import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation'; 
import registerCustomer from '@salesforce/apex/CustomerRegistrationController.registerCustomer';
import purpleBackground from '@salesforce/resourceUrl/PurpleBackground';
 
export default class CustomerRegistration extends NavigationMixin(LightningElement) {
 
    currentStep = 1;

    showSuccessModal = false;
 
    formData = {
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        address: '',
        aadhaar: '',
        password: '',
        confirmPassword: '',
        disclaimer: false
    };
 
    get isStep1() {
        return this.currentStep === 1;
    }
 
    get isStep2() {
        return this.currentStep === 2;
    }
 
    get isStep3() {
        return this.currentStep === 3;
    }
 
    handleChange(event) {
        const fieldName = event.target.name;

        const fieldValue =
            event.target.type === 'checkbox'
                ? event.target.checked
                : event.target.value;

        this.formData = {
            ...this.formData,
            [fieldName] : fieldValue
        };

        console.log('Field Name:', fieldName);
        console.log('Field Value:', fieldValue);
        console.log(
            'Updated Form Data:',
            JSON.stringify(this.formData)
        );
    }
    
    handleNext() {
        if (this.validateCurrentStep()) {
            this.currentStep++;
        }
    }
 
    handlePrevious() {
        if (this.currentStep > 1) {
            this.currentStep--;
        }
    }
 
    validateCurrentStep() {
        const inputs = this.template.querySelectorAll(
            'lightning-input, lightning-textarea'
        );
 
        let isValid = true;
 
        inputs.forEach(input => {
            if (!input.reportValidity()) {
                isValid = false;
            }
        });
 
        return isValid;
    }
 
    async handleSubmit() {

        if (!this.validateCurrentStep()) {
            return;
        }

        if (!this.formData.disclaimer) {
            alert('Please accept the disclaimer.');
            return;
        }

        if (this.formData.password !== this.formData.confirmPassword) {
            alert('Password and Confirm Password must match.');
            return;
        }

        try {

            const result = await registerCustomer({
                firstName: this.formData.firstName,
                lastName: this.formData.lastName,
                phone: this.formData.phone,
                email: this.formData.email,
                address: this.formData.address,
                aadhaar: this.formData.aadhaar,
                password: this.formData.password
            });

            console.log('Registration result:', result);

            this.showSuccessModal = true;

            this.currentStep = 1;

            this.formData = {
                firstName: '',
                lastName: '',
                phone: '',
                email: '',
                address: '',
                aadhaar: '',
                password: '',
                confirmPassword: '',
                disclaimer: false
            };

        } catch (error) {

            console.error('Registration error:', error);

            let message =
                'Registration failed. Please try again.';

            if (error?.body?.message) {
                message = error.body.message;
            }

            alert(message);
        }
    }

    handleCloseSuccessModal() {
        this.showSuccessModal = false;
    }
    
    handleLogin() {
        this.showSuccessModal = false;
    
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: '/login'
            }
        });
    }

    renderedCallback() {
        const background =
            this.template.querySelector('.registration-background');

        if (background) {
            background.style.backgroundImage =
                `linear-gradient(
                    rgba(255, 255, 255, 0.25),
                    rgba(255, 255, 255, 0.25)
                ),
                url("${purpleBackground}")`;
        }
    }
}