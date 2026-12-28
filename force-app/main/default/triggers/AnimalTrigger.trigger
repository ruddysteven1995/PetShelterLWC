trigger AnimalTrigger on Animal__c (before insert, after insert) {

    if (Trigger.isBefore && Trigger.isInsert) {
        AnimalTriggerHandler.OnBeforeInsert();
    }

    if (Trigger.isAfter && Trigger.isInsert) {
        AnimalTriggerHandler.OnAfterInsert();
    }
}