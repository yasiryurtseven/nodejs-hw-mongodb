import { DEFAULT_PAGINATION } from '../constants/pagination.js';
import { Contact } from '../db/contacts.js';
import { calculatePaginationData } from '../utils/calculatePaginationData.js';

export const getAllContacts = async (
  page = DEFAULT_PAGINATION.page,
  perPage = DEFAULT_PAGINATION.perPage,
  sortBy = DEFAULT_PAGINATION.sortBy,
  sortOrder = DEFAULT_PAGINATION.sortOrder,
  filter = {},
) => {
  const skip = (page - 1) * perPage;
  const limit = perPage;

  const contactQuery = Contact.find();

  if (filter.type) {
    contactQuery.where('contactType').equals(filter.type);
  }

  if (filter.isFavourite !== undefined) {
    contactQuery.where('isFavourite').equals(filter.isFavourite);
  }

  const totalContacts = await Contact.find()
    .merge(contactQuery)
    .countDocuments();

  const contacts = await contactQuery
    .skip(skip)
    .limit(limit)
    .sort({
      [sortBy]: sortOrder,
    })
    .collation({ locale: 'en', strength: 2 });

  const pagination = calculatePaginationData(totalContacts, page, perPage);

  return {
    data: contacts,
    pagination,
  };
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
