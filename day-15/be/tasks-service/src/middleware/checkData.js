const checkData = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        status: "failed",
        message: "The data you sent is invalid.",
        errors: error.details.map((detail) => detail.message),
      });
    }
    next();
  };
};

export default checkData;
