import * as searchService from '../services/search.service.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';

export const searchListings = asyncHandler(async (req, res) => {
  const { listings, meta } = await searchService.searchListings(req.query);
  sendSuccess(res, { data: { listings }, meta });
});
