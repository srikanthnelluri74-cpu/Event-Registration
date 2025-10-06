sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    
    return Controller.extend("practice.ui5.project1.controller.View1", {

        onInit: function () {
            var oReg = this.getView().getModel("regModel");
            if (!oReg) return;

            oReg.setProperty("/registrations", oReg.getProperty("/registrations") || []);
            oReg.setProperty("/seats", oReg.getProperty("/seats") || "1");
            oReg.setProperty("/selectedEvent", oReg.getProperty("/selectedEvent") || {});
            oReg.setProperty("/summaryText", oReg.getProperty("/summaryText") || "");
            oReg.setProperty("/totalCost", oReg.getProperty("/totalCost") || 0);
            oReg.setProperty("/formValid", oReg.getProperty("/formValid") || false);

            oReg.setProperty("/touchedName", false);
            oReg.setProperty("/touchedEmail", false);
            oReg.setProperty("/touchedPhone", false);
        },

        onNameChange: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            var oReg = this.getView().getModel("regModel");

            // mark touched
            if (!oReg.getProperty("/touchedName")) {
                oReg.setProperty("/touchedName", true);
            }

            if (value && value.trim().length > 0) {
                input.setValueState("Success").setValueStateText("");
            } else {
                if (oReg.getProperty("/touchedName")) {
                    input.setValueState("Error").setValueStateText("Name is required");
                } else {
                    input.setValueState("None").setValueStateText("");
                }
            }

            oReg.setProperty("/participantName", value);
            this._updateSummary();
            this._validateForm();
        },

        onEmailChange: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            var oReg = this.getView().getModel("regModel");

            if (!oReg.getProperty("/touchedEmail")) {
                oReg.setProperty("/touchedEmail", true);
            }

            var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (pattern.test(value)) {
                input.setValueState("Success").setValueStateText("");
            } else {
                if (oReg.getProperty("/touchedEmail")) {
                    input.setValueState("Error").setValueStateText("Invalid email format");
                } else {
                    input.setValueState("None").setValueStateText("");
                }
            }

            oReg.setProperty("/email", value);
            this._updateSummary();
            this._validateForm();
        },

        onPhoneChange: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            var oReg = this.getView().getModel("regModel");

            if (!oReg.getProperty("/touchedPhone")) {
                oReg.setProperty("/touchedPhone", true);
            }

            var pattern = /^\d{10}$/;
            if (pattern.test(value)) {
                input.setValueState("Success").setValueStateText("");
            } else {
                if (oReg.getProperty("/touchedPhone")) {
                    input.setValueState("Error").setValueStateText("Phone must be 10 digits");
                } else {
                    input.setValueState("None").setValueStateText("");
                }
            }

            oReg.setProperty("/phone", value);
            this._updateSummary();
            this._validateForm();
        },

        onEventChange: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");
            var oReg = this.getView().getModel("regModel");
            if (!oReg) return;

            if (!oSelectedItem) {
                oReg.setProperty("/selectedEvent", {});
                this._updateSummary();
                this._validateForm();
                return;
            }

            var selectedKey = oSelectedItem.getKey();
            var oEvents = this.getView().getModel("eventModel").getProperty("/events") || [];
            var selectedEvent = oEvents.find(e => e.eventName === selectedKey) || {};

            selectedEvent.availableSeats = parseInt(selectedEvent.availableSeats, 10);

            oReg.setProperty("/selectedEvent", selectedEvent);

            this.onSeatsChange(this.byId("cmbSeats"));

            this._updateSummary();
            this._validateForm();
        },

        onSeatsChange: function (oEventOrControl) {
            var oReg = this.getView().getModel("regModel");
            var cmbSeats = this.byId("cmbSeats");

            var seatsKey = (oEventOrControl.getParameter ? oEventOrControl.getSource().getSelectedKey() : "1");
            var seats = parseInt(seatsKey, 10);

            if (!oReg) return;

            var eventObj = oReg.getProperty("/selectedEvent") || {};
            var available = parseInt(eventObj.availableSeats, 10) || 0;
            if (seats > available) {
                var newSeats = (available > 0 ? available : 1);
                MessageToast.show("Maximum available seats for this event is " + newSeats + ". Adjusted selection.");
                seatsKey = newSeats.toString();
                if (cmbSeats.getSelectedKey() !== seatsKey) {
                    cmbSeats.setSelectedKey(seatsKey);
                }
            }

            oReg.setProperty("/seats", seatsKey);
            this._updateSummary();
            this._validateForm();
        },

        _validateForm: function () {
            var oView = this.getView();
            var oReg = oView.getModel("regModel");
            if (!oReg) return;

            var nameInput = oView.byId("inpName");
            var emailInput = oView.byId("inpEmail");
            var phoneInput = oView.byId("inpPhone");

            if (oReg.getProperty("/touchedName") && nameInput.getValue() === "") {
                nameInput.setValueState("Error").setValueStateText("Name is required");
            }
            if (oReg.getProperty("/touchedEmail") && emailInput.getValue() === "") {
                emailInput.setValueState("Error").setValueStateText("Email is required");
            }
            if (oReg.getProperty("/touchedPhone") && phoneInput.getValue() === "") {
                phoneInput.setValueState("Error").setValueStateText("Phone is required");
            }

            var nameValid = nameInput.getValueState() === "Success";
            var emailValid = emailInput.getValueState() === "Success";
            var phoneValid = phoneInput.getValueState() === "Success";
            var eventSelected = !!oReg.getProperty("/selectedEvent/eventName");

            oReg.setProperty("/formValid", (nameValid && emailValid && phoneValid && eventSelected));
        },

        onSubmit: function () {
            var oReg = this.getView().getModel("regModel");
            if (!oReg) return;

            oReg.setProperty("/touchedName", true);
            oReg.setProperty("/touchedEmail", true);
            oReg.setProperty("/touchedPhone", true);

            this._validateForm();
            if (!oReg.getProperty("/formValid")) {
                MessageBox.error("Please fill in all required fields and correct all errors.");
                return;
            }

            var selectedEvent = oReg.getProperty("/selectedEvent") || {};
            var seats = parseInt(oReg.getProperty("/seats"), 10) || 1;
            var price = parseFloat(selectedEvent.price) || 0;
            var totalCost = seats * price;

            var registration = {
                participantName: oReg.getProperty("/participantName"),
                email: oReg.getProperty("/email"),
                phone: oReg.getProperty("/phone"),
                seats: seats,
                selectedEvent: { ...selectedEvent },
                totalCost: totalCost.toFixed(2)
            };

            var registrations = oReg.getProperty("/registrations") || [];
            registrations.push(registration);
            oReg.setProperty("/registrations", registrations);

            var oEventModel = this.getView().getModel("eventModel");
            var oEvents = oEventModel.getProperty("/events") || [];
            var idx = oEvents.findIndex(e => e.eventName === selectedEvent.eventName);

            if (idx !== -1) {
                var newAvailableSeats = oEvents[idx].availableSeats - seats;
                oEvents[idx].availableSeats = Math.max(0, newAvailableSeats);
                oEventModel.refresh();
                oReg.setProperty("/selectedEvent/availableSeats", oEvents[idx].availableSeats);
            }

            // Reset form
            oReg.setProperty("/participantName", "");
            oReg.setProperty("/email", "");
            oReg.setProperty("/phone", "");
            oReg.setProperty("/seats", "1");
            oReg.setProperty("/selectedEvent", {});
            oReg.setProperty("/formValid", false);
            oReg.setProperty("/summaryText", "");
            oReg.setProperty("/totalCost", 0);

            oReg.setProperty("/touchedName", false);
            oReg.setProperty("/touchedEmail", false);
            oReg.setProperty("/touchedPhone", false);

            this.byId("inpName").setValueState("None");
            this.byId("inpEmail").setValueState("None");
            this.byId("inpPhone").setValueState("None");
            this.byId("cmbEvent").setSelectedKey(null);

            MessageBox.success("Registration successful for " + registration.participantName);
        },

        _updateSummary: function () {
            var oReg = this.getView().getModel("regModel");
            if (!oReg) return;

            var eventObj = oReg.getProperty("/selectedEvent") || {};
            var seats = parseInt(oReg.getProperty("/seats"), 10) || 0;
            var price = parseFloat(eventObj.price) || 0;

            if (eventObj.eventName && seats > 0 && price > 0) {
                var total = seats * price;
                var summary =
                    "Event: " + eventObj.eventName + "\n" +
                    "Category: " + (eventObj.category || "N/A") + "\n" +
                    "Seats: " + seats + "\n" +
                    "Price per seat: ₹" + price.toFixed(2) + "\n" +
                    "Date: " + (eventObj.date || "TBD") + "\n" +
                    "Location: " + (eventObj.location || "TBD") + "\n" +
                    "Total Cost: " + total;
                oReg.setProperty("/summaryText", summary);
            } else {
                var noEventMsg = eventObj.eventName
                    ? "Price details unavailable or select seats."
                    : "Please select an event to see registration summary.";
                oReg.setProperty("/summaryText", noEventMsg);
                oReg.setProperty("/totalCost", 0);
            }
        }

    });
});
