import { LightningElement, wire, api } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import PHOTO_FIELD from '@salesforce/schema/Animal__c.Photo_URL__c';

export default class ImagePreviewer extends LightningElement {

    @api recordId;
    photoURL;
    isLoading = true;
    imageFailed = false;

    @wire(getRecord, {
        recordId: '$recordId',
        fields: [PHOTO_FIELD]
    })
    wiredRecord({ error, data }) {

        if (data) {
            this.photoURL = getFieldValue(data, PHOTO_FIELD);
            this.imageFailed = false;
            this.isLoading = false;

        } else if (error) {
            console.error('Error loading animal photo:', error);
            this.photoURL = null;
            this.isLoading = false;
        }
    }

    get imageURL() {
        return this.photoURL;
    }

    get hasPhoto() {
        return !!this.photoURL && !this.imageFailed;
    }

    handleImageError() {
        this.imageFailed = true;
    }
}