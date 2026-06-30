export const calculatePaginationData = (total, page, perPage) => {
  const totalContacts = total;
  const totalPages = Math.ceil(totalContacts / perPage);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    currentPage: page,
    perPage,
    totalContacts,
    totalPages,
    hasNextPage,
    hasPrevPage,
  };
};
