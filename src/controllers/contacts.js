import {
  getAllContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
} from '../services/contacts.js';
import { parsePaginationParams } from '../utils/parsePaginationParams.js';
import { parseSortParams } from '../utils/parseSortParams.js';
import { parseFilterParams } from '../utils/parseFilterParams.js';
import { uploadToCloudinary } from '../utils/uploadToCloudinary.js';

import createHttpError from 'http-errors';

export const getContactsController = async (req, res, next) => {
  try {
    const queryParams = req.query;
    const { page, perPage } = parsePaginationParams(queryParams);
    const { sortBy, sortOrder } = parseSortParams(queryParams);
    const filter = parseFilterParams(queryParams);

    const contacts = await getAllContacts(
      page,
      perPage,
      sortBy,
      sortOrder,
      filter,
      req.user._id,
    );

    res.status(200).json({
      status: 200,
      message: ' Successfully found contacts',
      data: contacts,
    });
  } catch (error) {
    next(error);
  }
};

export const getContactByIdController = async (req, res) => {
  const { contactId } = req.params;
  const contact = await getContactById(contactId, req.user._id);

  if (!contact) {
    throw createHttpError(404, 'Contact not found');
  }
  res.status(200).json({
    status: 200,
    message: ` Successfully found contact with id ${contactId}`,
    data: contact,
  });
};

export const createContactController = async (req, res) => {
  const file = req.file;
  let photoUrl = null;

  if (file) {
    photoUrl = await uploadToCloudinary(file.path);
  }

  const contactData = {
    ...req.body,
    photo: photoUrl,
  };

  const contact = await createContact(contactData, req.user._id);

  res.status(201).json({
    status: 201,
    message: 'Successfully created new contact',
    data: contact,
  });
};

export const patchContactController = async (req, res) => {
  const { contactId } = req.params;
  const file = req.file;
  const updateContactData = req.body;

  if (file) {
    const photoUrl = await uploadToCloudinary(file.path);
    updateContactData.photo = photoUrl;
  }
  const updatedContactData = await updateContact(
    contactId,
    updateContactData,
    req.user._id,
  );

  if (!updatedContactData) {
    throw createHttpError(404, 'Contact not found');
  }
  res.status(200).json({
    status: 200,
    message: 'Successfully patched contact',
    data: updatedContactData,
  });
};

export const deleteContactController = async (req, res) => {
  const { contactId } = req.params;
  const deletedContact = await deleteContact(contactId, req.user._id);

  if (!deletedContact) {
    throw createHttpError(404, 'Contact not found');
  }
  res.status(200).json({
    status: 200,
    message: 'Successfully deleted contact',
    data: deletedContact,
  });
};
