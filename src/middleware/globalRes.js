


export const globalRes = (res, statusCode, message, data = null, pagination) => {
  const response = {success: true,message,data};

  if (pagination) response.pagination = pagination;

  res.status(statusCode).json(response);
};
