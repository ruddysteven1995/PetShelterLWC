public with sharing class AnimalTriggerHandler {

    public static final String DEFAULT_IMAGE_RESOURCE = 'DefaultAnimalImage';

    public static void OnBeforeInsert() {        
        assignDefaultImage();
    }

    public static void OnAfterInsert() {
        addDogPhoto();
        // insertDetailRecords();    
    }

    // Assign default image for all animals
    private static void assignDefaultImage(){
        String defaultImageUrl = AnimalImageUtils.getDefaultImageUrl();
        try {
            for (Animal__c record : (List<Animal__c>)Trigger.new) {
                record.Photo_URL__c = defaultImageUrl;
            }

        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    // Trigger handler to call out API in order to retrieve and insert the photo url for the Animal
    private static void addDogPhoto(){
        try {
            List<Id> toAddPhoto = new List<Id>();
            for (Animal__c record : (List<Animal__c>)Trigger.new) {
                if (record.Type__c == AnimalTypeConstants.DOG && String.isNotBlank(record.Breed__c)) {
                    toAddPhoto.add(record.Id);
                }
            }

            if (!toAddPhoto.isEmpty()) {
                System.enqueueJob(new GetDogPhotosQueue(toAddPhoto));
            }
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    // private static void insertDetailRecords() {
    //     List<Animal_Detail__c> newDetailsToInsert = new List<Animal_Detail__c>();
    //     Set <Id> recordIds = Trigger.NewMap.keySet();
    //     List<Animal_Detail__c> existingDetailItems = [SELECT Id, Animal_Identifier__c FROM Animal_Detail__c WHERE Animal_Identifier__c IN :recordIds];
        
    //     if (!existingDetailItems.isEmpty()) {
    //         for (Animal_Detail__c itemRecord : existingDetailItems) {
    //             recordIds.remove(itemRecord.Animal_Identifier__c);
    //         }
    //     }
    //     if (existingDetailItems.isEmpty() || recordIds.size() > 0) {
    //         for (Id recordId : recordIds) {
    //             Animal_Detail__c record = new Animal_Detail__c();
    //             record.Animal_Identifier__c = recordId;
    //             newDetailsToInsert.add(record);
    //         }
    //     }

    //     if (!newDetailsToInsert.isEmpty()) {
    //         insert newDetailsToInsert;
    //     }
    // }
}