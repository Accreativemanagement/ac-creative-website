// Netlify Function: POST /api/lead → Follow Up Boss.
// Set FUB_API_KEY in Netlify: Site configuration → Environment variables.
import { handleLead } from '../lib/lead.mjs';

export default async (request) =>
  handleLead(request, {
    FUB_API_KEY: Netlify.env.get('FUB_API_KEY'),
    FUB_SYSTEM: Netlify.env.get('FUB_SYSTEM'),
    FUB_SYSTEM_KEY: Netlify.env.get('FUB_SYSTEM_KEY'),
  });

export const config = { path: '/api/lead' };
