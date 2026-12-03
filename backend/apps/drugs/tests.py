from datetime import date
from unittest.mock import patch
from django.test import TestCase
from rest_framework.test import APIClient
from apps.drugs.models import Manufacturer, Drug, LabResult, CitizenReport, ResultType
from apps.labs.models import Lab
from apps.users.models import User, AdminUser


class MedwatchCoreTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.mfr = Manufacturer.objects.create(
            name='Kerala Pharma Ltd',
            license_number='KL-LIC-001',
            state='Kerala',
        )
        self.lab = Lab.objects.create(
            name='Kerala Drug Testing Laboratory',
            accreditation_no='NABL-KL-01',
            state='Kerala',
            lab_type='STATE',
        )
        self.drug = Drug.objects.create(
            brand_name='Paracip 500',
            generic_name='Paracetamol',
            salt_composition='Paracetamol 500mg',
            manufacturer=self.mfr,
        )

        # Create staff users
        self.approver_user = User.objects.create_user(
            mobile='9111111111', name='Test Approver', password='Password@123'
        )
        AdminUser.objects.create(
            user=self.approver_user,
            role='APPROVER',
            department='Kerala Drug Control',
            employee_id='EMP-APP-1',
            designation='Drug Inspector',
            licence_number='KL-DI-100',
            is_verified=True,
        )

        self.uploader_user = User.objects.create_user(
            mobile='9222222222', name='Test Uploader', password='Password@123'
        )
        AdminUser.objects.create(
            user=self.uploader_user,
            role='UPLOADER',
            department='Kerala Drug Control',
            employee_id='EMP-UPL-1',
            designation='Data Operator',
            is_verified=True,
        )

        self.officer_user = User.objects.create_user(
            mobile='9333333333', name='Test Officer', password='Password@123'
        )
        AdminUser.objects.create(
            user=self.officer_user,
            role='DEPT_OFFICER',
            department='Kerala Drug Control',
            employee_id='EMP-OFF-1',
            designation='Field Officer',
            is_verified=True,
        )

    def test_six_verdict_rules_and_never_pass(self):
        """Verify all official verdict statuses and ensure 'PASS' is never returned."""
        # 1. DATA_UNAVAILABLE when input is missing
        resp = self.client.post('/api/v1/search/', {'batch_no': '', 'drug_name': ''}, format='json')
        self.assertEqual(resp.status_code, 400)
        self.assertEqual(resp.data['status'], 'DATA_UNAVAILABLE')
        self.assertNotIn('PASS', str(resp.data).upper())

        # 2. NO_ADVERSE when batch is not in any failed list
        resp = self.client.post('/api/v1/search/', {'batch_no': 'CLEAN-999', 'drug_name': 'Unlisted Med'}, format='json')
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data['status'], 'NO_ADVERSE')
        self.assertNotIn('PASS', str(resp.data).upper())

        # 3-6. NSQ, SPURIOUS, ADULTERATED, MISBRANDED
        for idx, rtype in enumerate([ResultType.NSQ, ResultType.SPURIOUS, ResultType.ADULTERATED, ResultType.MISBRANDED]):
            batch = f'BAD-{idx}'
            LabResult.objects.create(
                drug=self.drug,
                batch_no=batch,
                lab=self.lab,
                result_type=rtype,
                test_date=date(2026, 1, 15),
                action_taken='Recall issued',
                is_active=True,
            )
            r = self.client.post('/api/v1/search/', {'batch_no': batch, 'drug_name': 'Paracip 500'}, format='json')
            self.assertEqual(r.status_code, 200)
            self.assertEqual(r.data['status'], 'FOUND')
            self.assertEqual(r.data['result']['result_status'], rtype)
            self.assertNotIn('PASS', str(r.data).upper())

    def test_two_person_verification_and_rbac(self):
        """Staged drugs stay hidden until an Approver approves them; Uploaders cannot approve."""
        staged = LabResult.objects.create(
            drug=self.drug,
            batch_no='STAGED-01',
            lab=self.lab,
            result_type=ResultType.NSQ,
            test_date=date(2026, 2, 1),
            action_taken='Failed dissolution',
            is_active=False,
        )

        # Hidden from public search while in staging
        r_hidden = self.client.post('/api/v1/search/', {'batch_no': 'STAGED-01', 'drug_name': 'Paracip 500'}, format='json')
        self.assertNotEqual(r_hidden.data.get('status'), 'FOUND')

        # Anonymous user blocked from staff stats
        r_anon = self.client.get('/api/v1/auth/staff/stats/')
        self.assertEqual(r_anon.status_code, 401)

        # Uploader cannot approve staged drug (403)
        self.client.force_authenticate(user=self.uploader_user)
        r_forbidden = self.client.patch(f'/api/v1/auth/staff/pending-results/{staged.id}/', {'action': 'approve'}, format='json')
        self.assertEqual(r_forbidden.status_code, 403)

        # Approver can approve staged drug
        self.client.force_authenticate(user=self.approver_user)
        r_ok = self.client.patch(f'/api/v1/auth/staff/pending-results/{staged.id}/', {'action': 'approve'}, format='json')
        self.assertEqual(r_ok.status_code, 200)

        staged.refresh_from_db()
        self.assertTrue(staged.is_active)

        # Now visible in public search
        self.client.force_authenticate(user=None)
        r_live = self.client.post('/api/v1/search/', {'batch_no': 'STAGED-01', 'drug_name': 'Paracip 500'}, format='json')
        self.assertEqual(r_live.data['status'], 'FOUND')

    def test_citizen_report_tracking_and_mandatory_inspector_notes(self):
        """Citizen report creates MW-RPT code, tracks live, and enforces notes before resolving."""
        r_create = self.client.post('/api/v1/drugs/report/', {
            'drug_name': 'Dolo 650',
            'batch_no': 'DL-TEST-1',
            'district': 'Ernakulam',
            'issue_type': 'SUSPECTED_FAKE',
            'description': 'Blister strip spelling looks suspicious.',
        }, format='json')
        self.assertEqual(r_create.status_code, 201)
        ref_code = r_create.data['reference_code']
        report_id = r_create.data['report_id']

        # Public tracker lookup
        r_track = self.client.get(f'/api/v1/drugs/report/track/?ref={ref_code}')
        self.assertEqual(r_track.status_code, 200)
        self.assertEqual(r_track.data['status'], 'NEW')

        # Resolving without inspector_notes must fail (400)
        self.client.force_authenticate(user=self.approver_user)
        r_no_notes = self.client.patch(f'/api/v1/auth/staff/reports/{report_id}/', {
            'status': 'RESOLVED',
            'inspector_notes': '',
        }, format='json')
        self.assertEqual(r_no_notes.status_code, 400)

        # Resolving WITH inspector_notes succeeds
        r_resolved = self.client.patch(f'/api/v1/auth/staff/reports/{report_id}/', {
            'status': 'RESOLVED',
            'inspector_notes': 'Inspected pharmacy and collected sample for lab test.',
        }, format='json')
        self.assertEqual(r_resolved.status_code, 200)

    def test_cdsco_auto_sync_permissions(self):
        """Only SUPER_ADMIN / UPLOADER can trigger CDSCO auto-sync."""
        self.client.force_authenticate(user=self.officer_user)
        r_denied = self.client.post('/api/v1/auth/staff/cdsco-sync/')
        self.assertEqual(r_denied.status_code, 403)

        self.client.force_authenticate(user=self.uploader_user)
        with patch('apps.drugs.cdsco_sync.sync_latest_cdsco_nsq') as mock_sync:
            mock_sync.return_value = {
                'checked_pages': ['https://cdsco.gov.in/opencms/opencms/en/Notifications/Alerts/'],
                'pdfs_found': [],
                'processed_urls': [],
                'imported_count': 0,
                'skipped_count': 0,
                'records': [],
                'errors': [],
            }
            r_ok = self.client.post('/api/v1/auth/staff/cdsco-sync/')
            self.assertEqual(r_ok.status_code, 200)
            mock_sync.assert_called_once()
