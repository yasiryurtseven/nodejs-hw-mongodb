import { DEFAULT_PAGINATION } from '../constants/pagination.js';
import { Contact } from '../db/models/contacts.js';
import { calculatePaginationData } from '../utils/calculatePaginationData.js';

export const getAllContacts = async (
  page = DEFAULT_PAGINATION.page,
  perPage = DEFAULT_PAGINATION.perPage,
  sortBy = DEFAULT_PAGINATION.sortBy,
  sortOrder = DEFAULT_PAGINATION.sortOrder,
  filter = {},
  userId,
) => {
  const skip = (page - 1) * perPage;
  const limit = perPage;

  const contactQuery = Contact.find({ userId });

  if (filter.type) {
    contactQuery.where('contactType').equals(filter.type);
  }

  if (filter.isFavourite !== undefined) {
    contactQuery.where('isFavourite').equals(filter.isFavourite);
  }

  const totalContacts = await Contact.find({ userId })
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

export const getContactById = async (id, userId) => {
  const contact = await Contact.findOne({ _id: id, userId });
  return contact;
};

export const createContact = async (newContact, userId) => {
  const contact = await Contact.create({ ...newContact, userId });
  return contact;
};

export const updateContact = async (
  id,
  updateContact,
  userId,
  options = {},
) => {
  const contact = await Contact.findOneAndUpdate(
    { _id: id, userId },
    updateContact,
    {
      new: true,
      includeResultMetadata: true,
      ...options,
    },
  );
  if (!contact) return null;

  return contact.value;
};

export const deleteContact = async (id, userId) => {
  const contact = await Contact.findOneAndDelete({ _id: id, userId });
  if (!contact) return null;

  return contact;
};
