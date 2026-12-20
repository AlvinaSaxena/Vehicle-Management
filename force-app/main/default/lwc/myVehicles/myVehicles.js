import { LightningElement, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation'; 
import getMyVehicles from '@salesforce/apex/CustomerVehicleController.getMyVehicles';
import purpleCarBackground from '@salesforce/resourceUrl/PurpleCarBackground';

 
export default class MyVehicles extends NavigationMixin(LightningElement) {
 
    vehicles = [];
    errorMessage = '';
    isLoading = true;
 
    @wire(getMyVehicles)
    wiredVehicles({ data, error }) {
 
        this.isLoading = false;
 
        if (data) {
            this.vehicles = data;
            this.errorMessage = '';
        } else if (error) {
            this.vehicles = [];
 
            this.errorMessage =
                error?.body?.message ||
                'Unable to load your vehicles.';
        }
    }
 
    get hasVehicles() {
        return this.vehicles.length > 0;
    }
 
    get showNoVehicles() {
        return !this.isLoading &&
               !this.errorMessage &&
               this.vehicles.length === 0;
    }

    handleRaiseCase(event) {
        const vehicleId = event.currentTarget.dataset.vehicleId;
    
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'Customer_Case_Form__c'
            },
            state: {
                c__vehicleId: vehicleId
            }
        });
    }

    handleViewCases() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: '/my-cases'
            }
        });
    }
 
    renderedCallback() {
        const background =
            this.template.querySelector('.vehicle-page-background');

        if (background) {
            background.style.backgroundImage =
                `linear-gradient(
                    rgba(12, 4, 25, 0.45),
                    rgba(38, 8, 65, 0.55)
                ),
                url("${purpleCarBackground}")`;
        }
    }
}