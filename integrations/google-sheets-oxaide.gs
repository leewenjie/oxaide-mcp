/**
 * Oxaide Singapore UEN & IRAS GST Custom Functions for Google Sheets.
 *
 * Setup (60 seconds):
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Paste this file, save, and set your Oxaide API key in Script Properties
 *      (Project Settings -> Script Properties -> add key: OXAIDE_API_KEY).
 *      Get a free 50-call/month sandbox key at https://oxaide.com/developers.
 *   3. Use in any cell:
 *      =OXAIDE_UEN("201806463W")          -> Returns [Name, Status, Entity Type, GST Registered]
 *      =OXAIDE_GST("201806463W")          -> Returns "GST Registered" / "Not GST Registered" / "Unknown (null)"
 *      =OXAIDE_STATUS("201806463W")       -> Returns ACRA status (e.g. "Live Company")
 */

function _oxaideFetchEntity_(uen) {
  var clean = String(uen || "").trim().toUpperCase();
  if (!clean) return null;
  var cache = CacheService.getScriptCache();
  var cacheKey = "oxaide_v1_" + clean;
  var cached = cache.get(cacheKey);
  if (cached) return JSON.parse(cached);

  var apiKey = PropertiesService.getScriptProperties().getProperty("OXAIDE_API_KEY");
  if (!apiKey) {
    throw new Error("Set Script Property OXAIDE_API_KEY (get a free key at https://oxaide.com/developers)");
  }
  var url = "https://oxaide.com/api/v1/sg/entity/" + encodeURIComponent(clean);
  var resp = UrlFetchApp.fetch(url, {
    method: "get",
    headers: { Authorization: "Bearer " + apiKey },
    muteHttpExceptions: true,
  });
  var code = resp.getResponseCode();
  if (code === 404) return { notFound: true };
  if (code !== 200) throw new Error("Oxaide API HTTP " + code + ": " + resp.getContentText());
  var json = JSON.parse(resp.getContentText());
  var data = json.data || null;
  if (data) cache.put(cacheKey, JSON.stringify(data), 21600);
  return data;
}

/**
 * Look up a Singapore ACRA UEN and return [Name, Status, Entity Type, GST Flag].
 * @param {string} uen Singapore ACRA UEN (e.g. "201806463W")
 * @return {Array} Row of entity details
 * @customfunction
 */
function OXAIDE_UEN(uen) {
  var d = _oxaideFetchEntity_(uen);
  if (!d || d.notFound) return [["NOT FOUND", "", "", ""]];
  var gst = d.gst_registered === true ? "TRUE" : (d.gst_registered === false ? "FALSE" : "UNKNOWN (NULL)");
  return [[d.name || "", d.status || "", d.entity_type || "", gst]];
}

/**
 * Return cached IRAS GST registration status for a Singapore UEN.
 * Note: null means unknown (not yet cached), never unregistered.
 * @param {string} uen Singapore ACRA UEN
 * @return {string}
 * @customfunction
 */
function OXAIDE_GST(uen) {
  var d = _oxaideFetchEntity_(uen);
  if (!d || d.notFound) return "NOT FOUND";
  if (d.gst_registered === true) return "GST Registered";
  if (d.gst_registered === false) return "Not GST Registered";
  return "Unknown (verify live at oxaide.com/tools/gst-check)";
}

/**
 * Return ACRA entity status for a Singapore UEN.
 * @param {string} uen Singapore ACRA UEN
 * @return {string}
 * @customfunction
 */
function OXAIDE_STATUS(uen) {
  var d = _oxaideFetchEntity_(uen);
  if (!d || d.notFound) return "NOT FOUND";
  return d.status || "";
}
