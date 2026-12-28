import { LightningElement, wire } from 'lwc';
import Modal from 'c/createNewAnimal';
import getDogBreedList from "@salesforce/apex/AnimalShelterController.getDogBreedList";


export default class Container extends LightningElement {

    animalRecordId = '';
    detailRecordId = '';

    dogsBreedList;
    
    animalRecords;
    showEmptyHeader = false;
    isLoading = true;

    newAnimalCreated;

    @wire(getDogBreedList)
    wiredBreeds({ error, data }) {
        if (data) {
            this.dogsBreedList = data;
        } else if (error) {
            console.error(error)
        }
    }

    handleGetAnimalRecords(event) {
        this.animalRecords = event.detail;
        this.showEmptyHeader = !this.animalRecords || this.animalRecords.length === 0;
    }

    handleLoadingChange(event) {
        this.isLoading = event.detail;
    }

    handleCreateNewAnimal() {
        Modal.open({
            size: 'small',
            animalRecordId: this.recordId,
            detailRecordId: this.detailRecordId,
            dogsBreedList: this.dogsBreedList
        }).then((result) => {
            if (result) {
                const animalsComponent = this.template.querySelector( 'c-animals-for-adoption');
                if (animalsComponent) {
                    this.newAnimalCreated = result;
                    animalsComponent.refreshList();
                }
            }
        });
    }
}