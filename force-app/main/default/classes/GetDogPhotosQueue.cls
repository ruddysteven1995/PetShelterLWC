
public with sharing class GetDogPhotosQueue implements Queueable, Database.AllowsCallouts {
    private static final Integer MAX_CALLOUTS_PER_JOB = 99;
    private List<Id> animalIds;

    public GetDogPhotosQueue(List<Id> animalIds) {
        this.animalIds = animalIds;
    }

    public void execute(QueueableContext context) {
        Animal_Shelter_Settings__c settings = Animal_Shelter_Settings__c.getOrgDefaults();
        if (settings == null || String.isBlank(settings.Dog_Breed_API__c)) {
            throw new AnimalPhotoConfigurationException('Dog API URL is not configured.');
        }

        String apiUrl = settings.Dog_Breed_API__c;

        // Retrieve Animals
        List<Animal__c> animals = [
                                    SELECT Id, Breed__c, Photo_URL__c
                                    FROM Animal__c
                                    WHERE Id IN :animalIds
                                ];

        List<Animal__c> recordsToUpdate = new List<Animal__c>();
        List<Id> remainingAnimalIds = new List<Id>();

        Http http = new Http();
        Integer calloutCount = 0;

        for (Integer i = 0; i < animals.size(); i++) {
            // Check callout limit
            if (calloutCount >= MAX_CALLOUTS_PER_JOB) {
                for (Integer j = i; j < animals.size(); j++) {
                    remainingAnimalIds.add(animals[j].Id);
                }
                break;
            }

            Animal__c currentAnimal = animals[i];

            // Skip animals without a breed
            if (String.isBlank(currentAnimal.Breed__c)) {
                continue;
            }

            String breed = currentAnimal.Breed__c.trim().replace(' ', '/').toLowerCase();

            try {
                HttpRequest req = new HttpRequest();
                req.setEndpoint(apiUrl + 'breed/' + breed + '/images/random');
                req.setMethod('GET');

                calloutCount++;

                HttpResponse res = http.send(req);
                if (res.getStatusCode() == 200) {
                    Map<String, Object> bodyResponse =(Map<String, Object>) JSON.deserializeUntyped(res.getBody());

                    Object message = bodyResponse.get('message');

                    if (message != null && String.isNotBlank(String.valueOf(message))) {
                        String imageUrl = String.valueOf(message);
                        if (imageUrl.startsWith('https://') || imageUrl.startsWith('http://')) {
                            currentAnimal.Photo_URL__c = imageUrl;
                            recordsToUpdate.add(currentAnimal);
                        }
                    }
                } else {
                    System.debug('Dog API error: ' + res.getStatusCode());
                    System.debug(res.getBody());
                }
            } catch (Exception e) {
                System.debug('Error retrieving photo for Animal ' + currentAnimal.Id + ': ' + e.getMessage());
            }
        }

        if (!recordsToUpdate.isEmpty()) {
            update recordsToUpdate;
        }

        // Process remaining Animals in another Queueable
        if (!remainingAnimalIds.isEmpty()) {
            System.enqueueJob(new GetDogPhotosQueue(remainingAnimalIds));
        }
    }

    public class AnimalPhotoConfigurationException extends Exception {}
}
