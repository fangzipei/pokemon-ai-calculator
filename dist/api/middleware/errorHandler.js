"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
function errorHandler(err, req, res, 
// eslint-disable-next-line @typescript-eslint/no-unused-vars
_next) {
    console.error('[Error]', err.message);
    if (process.env.NODE_ENV === 'development') {
        console.error(err.stack);
    }
    const statusCode = err.statusCode ?? 500;
    const response = {
        success: false,
        error: err.message || '服务器内部错误',
    };
    res.status(statusCode).json(response);
}
