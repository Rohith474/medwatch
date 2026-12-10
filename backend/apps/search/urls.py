from django.urls import path
from .views import DrugSearchView, SearchAutocompleteView

urlpatterns = [
    path('', DrugSearchView.as_view(), name='drug-search'),
    path('autocomplete/', SearchAutocompleteView.as_view(), name='drug-search-autocomplete'),
]
