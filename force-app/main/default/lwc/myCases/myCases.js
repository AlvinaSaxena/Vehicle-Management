import { LightningElement, wire } from 'lwc';
import getMyCases from '@salesforce/apex/CustomerCaseController.getMyCases';
import purpleCollageBackground from '@salesforce/resourceUrl/PurpleCollageBackground';
 
export default class MyCases extends LightningElement {
 
    cases = [];
    isLoading = true;
    errorMessage = '';
 
    @wire(getMyCases)
    wiredCases({ data, error }) {
 
        this.isLoading = false;
 
        if (data) {
            this.cases = data;
            this.errorMessage = '';
        } else if (error) {
            this.cases = [];
 
            this.errorMessage =
                error?.body?.message ||
                error?.message ||
                'Unable to load your service cases.';
        }
    }
 
    get hasCases() {
        return this.cases.length > 0;
    }
 
    get showNoCases() {
        return !this.isLoading &&
               !this.errorMessage &&
               this.cases.length === 0;
    }

    renderedCallback() {
        const background =
            this.template.querySelector('.cases-page-background');

        if (background) {
            background.style.backgroundImage =
                `url("${purpleCollageBackground}")`;
        }
    }
}