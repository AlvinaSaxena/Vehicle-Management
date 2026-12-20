public without sharing class CustomerCaseController {
 
    @AuraEnabled(cacheable=true)
    public static List<Vehicle__c> getMyVehicles() {
 
        Id currentUserId = UserInfo.getUserId();
 
        List<Customer__c> customers = [
            SELECT Id, Contact__c
            FROM Customer__c
            WHERE User__c = :currentUserId
            LIMIT 1
        ];
 
        if (customers.isEmpty()) {
            return new List<Vehicle__c>();
        }
 
        return [
            SELECT
                Id,
                Name,
                Vehicle_Registration_Number__c,
                Date_Of_Sale__c,
                Warranty_Start_Date__c,
                Warranty_End_Date__c
            FROM Vehicle__c
            WHERE Customer__c = :customers[0].Id
            ORDER BY Date_Of_Sale__c DESC
        ];
    }
 
 
    @AuraEnabled
    public static String createCase(
        Id vehicleId,
        String subject,
        String description,
        String problemType
    ) {
        try {
 
            Id currentUserId = UserInfo.getUserId();
 
            Customer__c customer = [
                SELECT Id, Contact__c
                FROM Customer__c
                WHERE User__c = :currentUserId
                LIMIT 1
            ];
 
            if (customer.Contact__c == null) {
                throw new AuraHandledException(
                    'Customer Contact is not linked.'
                );
            }
 
            if (vehicleId == null) {
                throw new AuraHandledException(
                    'Please select a vehicle.'
                );
            }
 
            /*
             * Security check:
             * Make sure the selected vehicle actually belongs
             * to the logged-in customer.
             */
            List<Vehicle__c> vehicles = [
                SELECT Id, Name
                FROM Vehicle__c
                WHERE Id = :vehicleId
                AND Customer__c = :customer.Id
                LIMIT 1
            ];
 
            if (vehicles.isEmpty()) {
                throw new AuraHandledException(
                    'You are not authorized to create a Case for this vehicle.'
                );
            }
 
            if (String.isBlank(subject)) {
                throw new AuraHandledException(
                    'Please enter a subject.'
                );
            }
 
            if (String.isBlank(description)) {
                throw new AuraHandledException(
                    'Please describe the problem.'
                );
            }
 
            Case newCase = new Case(
                ContactId = customer.Contact__c,
                Vehicle__c = vehicleId,
                Subject = subject.trim(),
                Description = description.trim(),
                Problem_Type__c = problemType,
                Origin = 'Web',
                Status = 'New'
            );
 
            insert newCase;

            Case createdCase = [
                SELECT Id, CaseNumber FROM Case 
                WHERE Id = :newCase.Id 
                LIMIT 1
            ];
 
            return createdCase.CaseNumber;
 
        } catch (AuraHandledException e) {
            throw e;
 
        } catch (Exception e) {
            throw new AuraHandledException(
                'Unable to create Case: ' + e.getMessage()
            );
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<Case> getMyCases() {
    
        Id currentUserId = UserInfo.getUserId();
    
        List<Customer__c> customers = [
            SELECT Id
            FROM Customer__c
            WHERE User__c = :currentUserId
            LIMIT 1
        ];
    
        if (customers.isEmpty()) {
            return new List<Case>();
        }
    
        return [
            SELECT
                Id,
                CaseNumber,
                Subject,
                Description,
                Status,
                Priority,
                Problem_Type__c,
                CreatedDate,
                Vehicle__c,
                Vehicle__r.Name,
                Vehicle__r.Vehicle_Registration_Number__c
            FROM Case
            WHERE Vehicle__c IN (
                SELECT Id
                FROM Vehicle__c
                WHERE Customer__c = :customers[0].Id
            )
            ORDER BY CreatedDate DESC
        ];
    }
    
}