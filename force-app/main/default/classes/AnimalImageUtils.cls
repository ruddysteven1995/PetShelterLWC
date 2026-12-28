public with sharing class AnimalImageUtils {

    public static String getDefaultImageUrl() {
        Animal_Shelter_Settings__c settings = Animal_Shelter_Settings__c.getOrgDefaults();

        if (settings == null || String.isBlank(settings.Default_Image_Url__c)) {
            throw new AnimalImageConfigurationException('Default animal image URL is not configured.');
        }

        return URL.getOrgDomainUrl().toExternalForm() + '/sfc/servlet.shepherd/version/download/' + settings.Default_Image_Url__c;
    }

    public class AnimalImageConfigurationException extends Exception {}
}
