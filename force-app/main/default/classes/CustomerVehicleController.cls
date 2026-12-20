public without sharing class CustomerVehicleController {
 
    @AuraEnabled(cacheable=true)
    public static List<Vehicle__c> getMyVehicles() {
 
        Id currentUserId = UserInfo.getUserId();
 
        // Find the Customer record directly linked to the logged-in User
        List<Customer__c> customers = [
            SELECT Id
            FROM Customer__c
            WHERE User__c = :currentUserId
            LIMIT 1
        ];
 
        if (customers.isEmpty()) {
            return new List<Vehicle__c>();
        }
 
        Id customerId = customers[0].Id;
 
        // Find vehicles assigned to this Customer
        return [
            SELECT
                Id,
                Name,
                Vehicle_Registration_Number__c,
                Date_Of_Sale__c,
                Warranty_Start_Date__c,
                Warranty_End_Date__c
            FROM Vehicle__c
            WHERE Customer__c = :customerId
            ORDER BY Date_Of_Sale__c DESC
        ];
    }
}