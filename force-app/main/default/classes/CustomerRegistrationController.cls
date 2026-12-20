public without sharing class CustomerRegistrationController {

    @AuraEnabled
    public static String registerCustomer(
        String firstName,
        String lastName,
        String phone,
        String email,
        String address,
        String aadhaar,
        String password
    ) {
        try {

            // ------------------------------------------------
            // 1. REQUIRED FIELD VALIDATION
            // ------------------------------------------------

            if (String.isBlank(firstName)) {
                throw new AuraHandledException(
                    'First Name is missing.'
                );
            }

            if (String.isBlank(lastName)) {
                throw new AuraHandledException(
                    'Last Name is missing.'
                );
            }

            if (String.isBlank(phone)) {
                throw new AuraHandledException(
                    'Phone is missing.'
                );
            }

            if (String.isBlank(email)) {
                throw new AuraHandledException(
                    'Email is missing.'
                );
            }

            if (String.isBlank(address)) {
                throw new AuraHandledException(
                    'Address is missing.'
                );
            }

            if (String.isBlank(aadhaar)) {
                throw new AuraHandledException(
                    'Aadhaar Number is missing.'
                );
            }

            if (String.isBlank(password)) {
                throw new AuraHandledException(
                    'Password is missing.'
                );
            }


            // ------------------------------------------------
            // 2. CLEAN INPUT VALUES
            // ------------------------------------------------

            firstName = firstName.trim();
            lastName = lastName.trim();
            phone = phone.trim();
            email = email.trim().toLowerCase();
            address = address.trim();
            aadhaar = aadhaar.trim();


            // ------------------------------------------------
            // 3. AADHAAR VALIDATION
            // ------------------------------------------------

            if (!Pattern.matches('^[0-9]{12}$', aadhaar)) {
                throw new AuraHandledException(
                    'Aadhaar Number must contain exactly 12 digits.'
                );
            }


            // ------------------------------------------------
            // 4. EMAIL VALIDATION
            // ------------------------------------------------

            if (!Pattern.matches(
                '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
                email
            )) {
                throw new AuraHandledException(
                    'Please enter a valid email address.'
                );
            }


            // ------------------------------------------------
            // 5. CHECK EXISTING USER
            // ------------------------------------------------

            List<User> existingUsers = [
                SELECT Id
                FROM User
                WHERE Username = :email
                LIMIT 1
            ];

            if (!existingUsers.isEmpty()) {
                throw new AuraHandledException(
                    'An account already exists with this email address.'
                );
            }


            // ------------------------------------------------
            // 6. FIND VEHICLE CUSTOMERS ACCOUNT
            // ------------------------------------------------

            List<Account> accounts = [
                SELECT Id, OwnerId
                FROM Account
                WHERE Name = 'Vehicle Customers'
                LIMIT 1
            ];

            if (accounts.isEmpty()) {
                throw new AuraHandledException(
                    'Vehicle Customers account was not found.'
                );
            }

            Account customerAccount = accounts[0];


            // ------------------------------------------------
            // 7. CREATE CONTACT
            // ------------------------------------------------

            Contact customerContact = new Contact(
                FirstName = firstName,
                LastName = lastName,
                Email = email,
                Phone = phone,
                AccountId = customerAccount.Id,
                OwnerId = customerAccount.OwnerId
            );

            insert customerContact;


            // ------------------------------------------------
            // 8. PREPARE EXPERIENCE CLOUD USER
            // ------------------------------------------------

            User customerUser = new User(
                FirstName = firstName,
                LastName = lastName,
                Email = email,
                Username = email,
                Phone = phone,

                Alias = buildAlias(
                    firstName,
                    lastName
                ),

                CommunityNickname = buildCommunityNickname(
                    firstName,
                    lastName
                ),

                ContactId = customerContact.Id,

                TimeZoneSidKey = 'Asia/Kolkata',
                LocaleSidKey = 'en_IN',
                EmailEncodingKey = 'UTF-8',
                LanguageLocaleKey = 'en_US'
            );


            // ------------------------------------------------
            // 9. CREATE EXPERIENCE CLOUD USER
            // ------------------------------------------------

            String userId = Site.createExternalUser(
                customerUser,
                customerAccount.Id,
                password
            );

            if (String.isBlank(userId)) {
                throw new AuraHandledException(
                    'Unable to create the customer login.'
                );
            }


            // ------------------------------------------------
            // 10. CREATE CUSTOMER RECORD
            // ------------------------------------------------

            Customer__c customerRecord = new Customer__c(
                First_Name__c = firstName,
                Last_Name__c = lastName,
                Email__c = email,
                Phone__c = phone,
                Address__c = address,
                Aadhar_Number__c = aadhaar,
                Disclaimer_Accepted__c = true,
                Contact__c = customerContact.Id
            );

            insert customerRecord;


            // ------------------------------------------------
            // 11. SUCCESS
            // ------------------------------------------------

            return 'SUCCESS';

        } catch (Site.ExternalUserCreateException e) {

            List<String> displayMessages =
                e.getDisplayMessages();

            String message =
                'External user creation failed.';

            if (
                displayMessages != null &&
                !displayMessages.isEmpty()
            ) {
                message =
                    String.join(
                        displayMessages,
                        ' | '
                    );
            } else if (!String.isBlank(e.getMessage())) {
                message = e.getMessage();
            }

            throw new AuraHandledException(message);

        } catch (AuraHandledException e) {

            throw e;

        } catch (Exception e) {

            throw new AuraHandledException(
                'Registration failed: ' +
                e.getMessage()
            );
        }
    }


    // ------------------------------------------------
    // BUILD USER ALIAS
    // ------------------------------------------------

    private static String buildAlias(
        String firstName,
        String lastName
    ) {

        String firstPart = String.isBlank(firstName)
            ? 'CUS'
            : firstName.trim();

        String lastPart = String.isBlank(lastName)
            ? 'USER'
            : lastName.trim();


        String alias =
            firstPart.substring(
                0,
                Math.min(3, firstPart.length())
            )
            +
            lastPart.substring(
                0,
                Math.min(5, lastPart.length())
            );


        return alias.toLowerCase();
    }


    // ------------------------------------------------
    // BUILD UNIQUE COMMUNITY NICKNAME
    // ------------------------------------------------

    private static String buildCommunityNickname(
        String firstName,
        String lastName
    ) {

        String base =
            (String.isBlank(firstName)
                ? 'customer'
                : firstName.trim())
            +
            (String.isBlank(lastName)
                ? 'user'
                : lastName.trim());


        String nickname = base.replaceAll(
            '[^a-zA-Z0-9]',
            ''
        );


        // Keep space available for timestamp
        if (nickname.length() > 15) {
            nickname = nickname.substring(0, 15);
        }


        String timestamp =
            String.valueOf(
                DateTime.now().getTime()
            );


        return nickname + timestamp;
    }
}