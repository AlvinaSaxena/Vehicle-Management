import { LightningElement, track, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';
import purpleTulipBackground from '@salesforce/resourceUrl/PurpleTulipBackground';
import { NavigationMixin } from 'lightning/navigation'; 
 
import getMyVehicles from '@salesforce/apex/CustomerCaseController.getMyVehicles';
import createCase from '@salesforce/apex/CustomerCaseController.createCase';
 
export default class CustomerCaseForm extends NavigationMixin(LightningElement) {
 
    @track vehicleOptions = [];
 
    selectedVehicleId = '';
    vehicleIdFromUrl = '';
 
    problemType = '';
    subject = '';
    description = '';
 
    isSubmitting = false;
    successMessage = '';
    errorMessage = '';

    showSuccessModal = false;
    createdCaseNumber = '';
 
    problemTypeOptions = [
        { label: 'Mechanical Problem', value: 'Mechanical' },
        { label: 'Performance Problem', value: 'Performance' },
        { label: 'Engine Problem', value: 'Engine' },
        { label: 'Electrical Problem', value: 'Electrical' },
        { label: 'Brake Problem', value: 'Brake' },
        { label: 'Other', value: 'Other' }
    ];
 
    @wire(CurrentPageReference)
    getPageReference(pageRef) {
 
        if (pageRef && pageRef.state) {
 
            const vehicleId = pageRef.state.c__vehicleId;
 
            if (vehicleId) {
                this.vehicleIdFromUrl = vehicleId;
                this.selectedVehicleId = vehicleId;
 
            }
        }
    }
 
    connectedCallback() {
        this.loadVehicles();
    }
 
    loadVehicles() {
 
        getMyVehicles()
            .then(result => {

 
                this.vehicleOptions = result.map(vehicle => ({
                    label: `${vehicle.Name} - ${vehicle.Vehicle_Registration_Number__c}`,
                    value: vehicle.Id
                }));
 
                /*
                 * Once vehicle options are loaded,
                 * select the vehicle passed in the URL.
                 */
                if (this.vehicleIdFromUrl) {
 
                    const matchingVehicle =
                        this.vehicleOptions.find(
                            option =>
                                option.value === this.vehicleIdFromUrl
                        );
 
                    if (matchingVehicle) {
 
                        this.selectedVehicleId =
                            matchingVehicle.value;
 
                    } else {
 
                        this.errorMessage =
                            'The selected vehicle is not available for your account.';
                    }
                }
            })
            .catch(error => {
 
                this.errorMessage =
                    this.getErrorMessage(error);
            });
    }
 
    handleVehicleChange(event) {
 
        this.selectedVehicleId =
            event.detail.value;
 
        this.clearMessages();
    }
 
    handleProblemTypeChange(event) {
 
        this.problemType =
            event.detail.value;
 
        this.clearMessages();
    }
 
    handleSubjectChange(event) {
 
        this.subject =
            event.target.value;
 
        this.clearMessages();
    }
 
    handleDescriptionChange(event) {
 
        this.description =
            event.target.value;
 
        this.clearMessages();
    }
 
    handleSubmit() {
 
        this.clearMessages();
 
        if (!this.selectedVehicleId) {
 
            this.errorMessage =
                'Please select a vehicle.';
 
            return;
        }
 
        if (!this.problemType) {
 
            this.errorMessage =
                'Please select a problem type.';
 
            return;
        }
 
        if (!this.subject.trim()) {
 
            this.errorMessage =
                'Please enter a subject.';
 
            return;
        }
 
        if (!this.description.trim()) {
 
            this.errorMessage =
                'Please describe the problem.';
 
            return;
        }
 
        this.isSubmitting = true;
 
        createCase({
            vehicleId: this.selectedVehicleId,
            subject: this.subject,
            description: this.description,
            problemType: this.problemType
        })
            .then(caseNumber => {
 
                this.createdCaseNumber = caseNumber;
                this.showSuccessModal = true;
 
                this.selectedVehicleId = '';
                this.problemType = '';
                this.subject = '';
                this.description = '';
            })
            .catch(error => {
 
                this.errorMessage =
                    this.getErrorMessage(error);
            })
            .finally(() => {
 
                this.isSubmitting = false;
            });
    }
 
    clearMessages() {
 
        this.successMessage = '';
        this.errorMessage = '';
    }
 
    getErrorMessage(error) {
 
        if (error?.body?.message) {
            return error.body.message;
        }
 
        if (error?.message) {
            return error.message;
        }
 
        return 'Something went wrong. Please try again.';
    }

    handleViewCases() {
        this.showSuccessModal = false;
    
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: '/my-cases'
            }
        });
    }
    
    handleCloseSuccessModal() {
        this.showSuccessModal = false;
    }

    renderedCallback() {
        const background =
            this.template.querySelector('.case-page-background');

        if (background) {
            background.style.backgroundImage =
                `linear-gradient(
                    rgba(255, 255, 255, 0.18),
                    rgba(255, 255, 255, 0.18)
                ),
                url("${purpleTulipBackground}")`;
        }
    }
}