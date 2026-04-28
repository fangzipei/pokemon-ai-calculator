"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClient = getClient;
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const config_1 = require("../config");
let _client = null;
function getClient() {
    if (!_client) {
        _client = new sdk_1.default({
            apiKey: config_1.config.anthropicApiKey,
            ...(config_1.config.anthropicBaseUrl && { baseURL: config_1.config.anthropicBaseUrl }),
        });
    }
    return _client;
}
