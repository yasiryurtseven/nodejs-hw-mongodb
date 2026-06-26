import { Contact } from '../db/contacts.js';

export const getAllContacts = async () => {
  const contacts = await Contact.find();
  return contacts;
};

export const getContactById = async (id) => {
  const contact = await Contact.findById(id);
  return contact;
};

export const createContact = async (newContact) => {
  const contact = await Contact.create(newContact);
  return contact;
};

export const updateContact = async (id, updateContact, options = {}) => {
  const contact = await Contact.findByIdAndUpdate(id, updateContact, {
    new: true,
    includeResultMetadata: true,
    ...options,
  });
  if (!contact) return null;

  return contact.value;
};

export const deleteContact = async (id) => {
  const contact = await Contact.findByIdAndDelete(id);
  if (!contact) return null;

  return contact;
};
