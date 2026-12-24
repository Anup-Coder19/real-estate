export const sendSuccess = (res, {statusCode = 200, message = 'Success', data, meta} = {})=>{
    const body = {success: true, message, data};
    if(meta)
    {
        body.meta = meta;
    }
    return res.status(statusCode).json(body);
};

export const sendCreated = (res, optional = {})=>{
    sendSuccess(res, {statusCode: 201, message: 'Created Successfully', ...optional});
};