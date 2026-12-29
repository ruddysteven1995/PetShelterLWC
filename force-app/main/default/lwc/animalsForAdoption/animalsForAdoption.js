import { LightningElement, api, wire } from 'lwc';
import getAnimalsList from "@salesforce/apex/AnimalShelterController.getAnimalsList";
import { NavigationMixin } from "lightning/navigation";
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import ANIMAL_OBJECT from '@salesforce/schema/Animal__c';
import TYPE_FIELD from '@salesforce/schema/Animal__c.Type__c';
import STATUS_FIELD from '@salesforce/schema/Animal__c.Status__c';

export default class AnimalsForAdoption extends NavigationMixin(LightningElement) {
    
    animalsList = [];
    recordsToDisplay = [];
    totalRecords;
    currentPage = 1;
    recordsperpage = 8;
    totalPages = 1;
    pages = [];

    filters = {};
    recordsFiltered = [];

    isLoading = true;

    connectedCallback() {
        this.loadAnimals();
    }

    @wire(getObjectInfo, { objectApiName: ANIMAL_OBJECT })
    objectInfo;

    @wire(getPicklistValues, {
        recordTypeId: '$objectInfo.data.defaultRecordTypeId',
        fieldApiName: TYPE_FIELD
    })
    typePicklistValues;

    @wire(getPicklistValues, {
        recordTypeId: '$objectInfo.data.defaultRecordTypeId',
        fieldApiName: STATUS_FIELD
    })
    statusPicklistValues;

    get typeOptions() {
        return [
            { label: 'All', value: '' },
            ...(this.typePicklistValues?.data?.values || []).map(item => ({
                label: item.label,
                value: item.value
            }))
        ];
    }

    get statusOptions() {
        return [
            { label: 'All', value: '' },
            ...(this.statusPicklistValues?.data?.values || []).map(item => ({
                label: item.label,
                value: item.value
            }))
        ];
    }

    loadAnimals() {
        this.isLoading = true;
        this.sendLoadingEvent(true);
        getAnimalsList()
            .then(data => {
                this.animalsList = (Array.isArray(data) ? data : []).map(animal => ({
                    ...animal,
                    subtitle: [animal.Sex__c, animal.Breed__c || animal.Type__c].filter(Boolean).join(' · '),
                }));
                this.sortByFilter();
                this.sendEventToParent(this.animalsList);
            })
            .catch(error => {
                console.error('Error loading animals:', error);
                this.animalsList = [];
                this.sortByFilter();
            })
            .finally(() => {
                this.isLoading = false;
                this.sendLoadingEvent(false);
            });
    }

    sendEventToParent(animalsList) {
        this.dispatchEvent(
            new CustomEvent('sendanimalrecords', {
                detail: animalsList
            })
        );
    }

    handleViewMoreDetails(event) {
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: event.currentTarget.dataset.id,
                actionName: 'view',
            },
        });
    }

    setRecordsToDisplay() {
        this.totalRecords = this.recordsFiltered.length;
        this.currentPage = 1;
        this.totalPages = Math.ceil(
            this.totalRecords / this.recordsperpage
        );
        this.preparePaginationList();
        this.generatePageNumbers();
    }

    generatePageNumbers() {
        this.pages = [];
        for (let i = 1; i <= this.totalPages; i++) {
            this.pages.push({
                number: i,
                variant: i === this.currentPage ? 'brand' : 'neutral'
            });
        }
    }

    handlePageClick(event) {
        this.currentPage = parseInt(event.target.dataset.page, 10);

        this.preparePaginationList();
        this.generatePageNumbers();
    }

    preparePaginationList() {
        const records = this.recordsFiltered || [];
        let begin = (this.currentPage - 1) * parseInt(this.recordsperpage);
        let end = parseInt(begin) + parseInt(this.recordsperpage);
        this.recordsToDisplay = this.recordsFiltered.slice(begin, end);
    }

    handleChangeFilter(event) {
        const fieldName = event.target.name;
        const value = event.detail.value;
        this.filters = {
            ...this.filters,
            [fieldName]: value
        };
        this.sortByFilter();
    }

    sortByFilter() {
        let result = [...this.animalsList];
        Object.entries(this.filters).forEach(([field, value]) => {
            if (value) {
                result = result.filter(item => item[field] === value);
            }
        });
        this.recordsFiltered = result;
        this.setRecordsToDisplay();
    }

    @api
    refreshList() {
        this.loadAnimals();
    }

    get hasRecords() {
        return this.recordsToDisplay.length > 0;
    }

    get showPagination() {
        return this.totalPages > 1;
    }

    handleClearFilters() {
        this.filters = {};
        this.sortByFilter();
    }

    sendLoadingEvent(isLoading) {
        this.dispatchEvent(
            new CustomEvent('loadingchange', {
                detail: isLoading
            })
        );
    }

    handleEdit(event) {
        this.dispatchEvent(
            new CustomEvent('editanimal', { detail: event.currentTarget.dataset.id })
        );
    }
}