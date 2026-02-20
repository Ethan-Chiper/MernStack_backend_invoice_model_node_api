const twilio = require('twilio');
const {isEmpty} = require('../utils/helpers');

const TwilioService = {
    client: null,

    init: () => {
        if (TwilioService.client) return;

        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;

        if (!isEmpty(accountSid) && !isEmpty(authToken)) {
            TwilioService.client = twilio(accountSid, authToken);
        }
    },

    sendSMS: async (to, message) => {
        try {
            TwilioService.init();

            if (!TwilioService.client) {
                console.log('Mock SMS sent:', {to, message});
                return {success: true, mock: true, sid: 'mock_sid_' + Date.now()};
            }

            const result = await TwilioService.client.messages.create({
                body: message,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: to
            });

            return {success: true, sid: result.sid};
        } catch (error) {
            console.error('SMS sending failed:', error);
            throw new Error('Failed to send SMS: ' + error.message);
        }
    },

    sendWhatsApp: async (to, message) => {
        try {
            TwilioService.init();

            if (!TwilioService.client) {
                console.log('Mock WhatsApp sent:', {to, message});
                return {success: true, mock: true, sid: 'mock_sid_' + Date.now()};
            }

            const result = await TwilioService.client.messages.create({
                body: message,
                from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
                to: `whatsapp:${to}`
            });

            return {success: true, sid: result.sid};
        } catch (error) {
            console.error('WhatsApp sending failed:', error);
            throw new Error('Failed to send WhatsApp message: ' + error.message);
        }
    },

    sendOTP: async (phone, otp) => {
        const message = `Your OTP for Invoice System is: ${otp}. Valid for 10 minutes.`;
        return TwilioService.sendSMS(phone, message);
    }
};

module.exports = TwilioService;