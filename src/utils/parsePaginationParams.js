import { DEFAULT_PAGINATION } from '../constants/pagination.js';

const parseNumber = (value, defaultValue) => {
  const parseValue = Number(value);
  return isNaN(parseValue) ? defaultValue : parseValue;
};

export const parsePaginationParams = (query) => {
  const page = parseNumber(query.page, DEFAULT_PAGINATION.page);
  const perPage = parseNumber(query.perPage, DEFAULT_PAGINATION.perPage);

  return {
    page,
    perPage,
  };
};
