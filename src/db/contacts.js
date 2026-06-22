import { Schema, model } from 'mongoose';

const contactSchema = new Schema(
  {
    name: {
      type: 'String',
      required: true,
    },
    phoneNumber: {
      type: 'Number',
      required: true,
    },
    email: {
      type: 'String',
      required: true,
    },
    isFavourite: {
      type: 'Boolean',
      default: false,
    },
    contactType: {
      type: 'String',
      enum: ['work', 'home', 'personal'],
      default: 'personal',
    },
  },
  { timestamps: true, collection: 'contacts' },
);

export const Contact = model('contacts', contactSchema);
