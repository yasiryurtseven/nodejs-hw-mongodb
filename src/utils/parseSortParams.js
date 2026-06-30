import {
  DEFAULT_PAGINATION,
  SORT_ORDER,
  STUDENT_SORTABLE_FIELDS,
} from '../constants/pagination.js';

const parseSortOrder = (order) => {
  const knownSortOrders = [SORT_ORDER.ASC, SORT_ORDER.DESC];

  if (knownSortOrders.includes(order)) {
    return order;
  }
  return DEFAULT_PAGINATION.sortOrder;
};

const parseSortBy = (sortBy) => {
  if (STUDENT_SORTABLE_FIELDS.includes(sortBy)) {
    return sortBy;
  }
  return DEFAULT_PAGINATION.sortBy;
};

export const parseSortParams = (query) => {
  const sortOrder = parseSortOrder(query.sortOrder);
  const sortBy = parseSortBy(query.sortBy);

  return {
    sortOrder,
    sortBy,
  };
};
