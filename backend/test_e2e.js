import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = "http://localhost:5001/api";
const testAssetsDir = path.join(__dirname, "..", "test_assets");

// Helper to parse cookie from set-cookie headers
function getAuthCookie(responseHeaders) {
  const setCookie = responseHeaders.get("set-cookie");
  if (!setCookie) return null;
  // Extract token=... value
  const match = setCookie.match(/token=([^;]+)/);
  return match ? `token=${match[1]}` : null;
}

// Helper to parse cookie attributes
function verifyCookieFlags(responseHeaders) {
  const setCookie = responseHeaders.get("set-cookie");
  if (!setCookie) return { ok: false, error: "No set-cookie header found" };
  
  const httpOnly = /httponly/i.test(setCookie);
  const sameSiteStrict = /samesite=strict/i.test(setCookie);
  const secure = /secure/i.test(setCookie);
  
  return {
    ok: httpOnly && sameSiteStrict,
    details: { httpOnly, sameSiteStrict, secure, raw: setCookie }
  };
}

async function runTests() {
  console.log("🚀 Starting Programmatic End-to-End Testing...\n");
  // Wait 2 seconds for MongoDB connection to be fully established in the backend server
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Dynamically create temporary test assets directory for file upload validation
  if (!fs.existsSync(testAssetsDir)) {
    fs.mkdirSync(testAssetsDir, { recursive: true });
  }
  fs.writeFileSync(path.join(testAssetsDir, "invalid_file.pdf"), "dummy pdf content");
  fs.writeFileSync(path.join(testAssetsDir, "invalid_file.exe"), "dummy exe content");
  fs.writeFileSync(path.join(testAssetsDir, "large_image.jpg"), Buffer.alloc(6 * 1024 * 1024));
  fs.writeFileSync(path.join(testAssetsDir, "valid_logo.png"), Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64"));

  let passedCount = 0;
  let failedCount = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(` ✅ PASS: ${message}`);
      passedCount++;
    } else {
      console.log(` ❌ FAIL: ${message}`);
      failedCount++;
    }
  }

  try {
    // Test 1: Unauthorized Access Blocked
    try {
      const res = await fetch(`${BASE_URL}/callback`);
      assert(res.status === 401, `Direct API access without login returns 401 (got ${res.status})`);
    } catch (err) {
      assert(false, `Direct API access test failed: ${err.message}`);
    }

    // Test 2: Failed Login Validation
    try {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "wrong@capturewithus.com", password: "wrong" }),
      });
      assert(res.status === 401, `Login with invalid credentials returns 401 (got ${res.status})`);
    } catch (err) {
      assert(false, `Invalid login test failed: ${err.message}`);
    }

    // Test 3: Successful Login & Cookie Verification
    let authCookie = null;
    try {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "ansh@capturewithus.com", password: "Admin@capturewithus2026" }),
      });
      
      assert(res.status === 200, `Login with valid credentials returns 200 (got ${res.status})`);
      authCookie = getAuthCookie(res.headers);
      assert(!!authCookie, "Auth cookie is successfully returned in set-cookie header");
      
      const flags = verifyCookieFlags(res.headers);
      assert(flags.ok, `Cookie has security flags (HttpOnly=true, SameSite=Strict). Flags: ${JSON.stringify(flags.details)}`);
    } catch (err) {
      assert(false, `Successful login test failed: ${err.message}`);
    }

    if (!authCookie) {
      console.log("\n❌ Authentication failed. Aborting remaining tests.");
      process.exit(1);
    }

    // Test 4: Settings API Security Block
    try {
      const res = await fetch(`${BASE_URL}/services/123`, {
        method: "DELETE",
        headers: { Cookie: authCookie }
      });
      const data = await res.json();
      assert(res.status === 400, `DELETE /api/services/123 returns 400 Bad Request (got ${res.status})`);
      assert(data.success === false && data.message === "Invalid ID format.", `Error message matches 'Invalid ID format.' (got '${data.message}')`);
    } catch (err) {
      assert(false, `Invalid ObjectId test failed: ${err.message}`);
    }

    // Test 5: File Upload validation (PDF, EXE, 10MB, PNG)
    const uploadFile = async (filename) => {
      const filePath = path.join(testAssetsDir, filename);
      const fileBuffer = fs.readFileSync(filePath);
      const blob = new Blob([fileBuffer]);
      const formData = new FormData();
      formData.append("image", blob, filename);

      return await fetch(`${BASE_URL}/upload`, {
        method: "POST",
        headers: { Cookie: authCookie },
        body: formData,
      });
    };

    try {
      const resPdf = await uploadFile("invalid_file.pdf");
      const dataPdf = await resPdf.json();
      assert(resPdf.status === 400, `Uploading PDF file is rejected with 400 (got ${resPdf.status}: ${dataPdf.message})`);

      const resExe = await uploadFile("invalid_file.exe");
      const dataExe = await resExe.json();
      assert(resExe.status === 400, `Uploading EXE file is rejected with 400 (got ${resExe.status}: ${dataExe.message})`);

      const resLarge = await uploadFile("large_image.jpg");
      const dataLarge = await resLarge.json();
      assert(resLarge.status === 400, `Uploading 6MB file is rejected with 400 (got ${resLarge.status}: ${dataLarge.message})`);

      const resPng = await uploadFile("valid_logo.png");
      const dataPng = await resPng.json();
      assert(resPng.status === 200, `Uploading valid PNG logo is accepted with 200 (got ${resPng.status})`);
      assert(dataPng.success === true && !!dataPng.data.url, `Returns uploaded file URL: ${dataPng.data?.url}`);
    } catch (err) {
      assert(false, `File upload validation test failed: ${err.message}`);
    }

    // Test 6: Settings CRUD & Persistence
    let originalSettings = null;
    try {
      // 1. Get settings
      const getRes = await fetch(`${BASE_URL}/settings`);
      originalSettings = await getRes.json();
      assert(getRes.status === 200, "Successfully fetched current settings");

      // 2. Modify temporarily
      const updatedForm = {
        ...originalSettings.data,
        business: {
          ...originalSettings.data.business,
          tagline: "E2E Temp Test Tagline"
        }
      };

      const putRes = await fetch(`${BASE_URL}/settings`, {
        method: "PUT",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedForm)
      });
      assert(putRes.status === 200, `Updating settings returns 200 (got ${putRes.status})`);

      // 3. Verify public endpoint gets updated data
      const getRes2 = await fetch(`${BASE_URL}/settings`);
      const data2 = await getRes2.json();
      assert(data2.data.business.tagline === "E2E Temp Test Tagline", `Settings update persisted on public endpoint`);

      // 4. Restore original settings
      const restoreRes = await fetch(`${BASE_URL}/settings`, {
        method: "PUT",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(originalSettings.data)
      });
      assert(restoreRes.status === 200, "Successfully restored original settings back to database");
    } catch (err) {
      assert(false, `Settings CRUD test failed: ${err.message}`);
    }

    // Test 7: Services CRUD
    let serviceId = null;
    try {
      // 1. Create
      const res = await fetch(`${BASE_URL}/services`, {
        method: "POST",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: "E2E Test Service",
          description: "Temporary E2E test service desc.",
          badge: "Test",
          image: "/uploads/test.png",
          active: true,
          order: 10
        })
      });
      const result = await res.json();
      assert(res.status === 201 || res.status === 200, `Creating service returns success (got ${res.status})`);
      serviceId = result.data?._id;
      assert(!!serviceId, `Created service has valid ID: ${serviceId}`);
      assert(result.data.slug === "e2e-test-service", `Slug generated automatically: ${result.data.slug}`);

      // 2. Update/Toggle active state
      const updateRes = await fetch(`${BASE_URL}/services/${serviceId}`, {
        method: "PUT",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: "E2E Test Service Updated",
          active: false
        })
      });
      const updateResult = await updateRes.json();
      assert(updateRes.status === 200, `Updating service returns 200 (got ${updateRes.status})`);
      assert(updateResult.data.active === false, `Service active state updated to false`);

      // 3. Delete
      const delRes = await fetch(`${BASE_URL}/services/${serviceId}`, {
        method: "DELETE",
        headers: { Cookie: authCookie }
      });
      assert(delRes.status === 200, `Deleting service returns 200 (got ${delRes.status})`);
    } catch (err) {
      assert(false, `Services CRUD test failed: ${err.message}`);
    }

    // Test 8: Leads (Callback Request) Submission, Status, and Archive
    let leadId = null;
    try {
      // 1. Public submission (no cookies)
      const res = await fetch(`${BASE_URL}/callback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "E2E Lead User",
          phone: "9876543210",
          email: "e2elead@example.com",
          eventType: "Wedding Photography",
          eventStartDate: new Date().toISOString(),
          eventEndDate: new Date(Date.now() + 86400000).toISOString(),
          location: "Mumbai",
          message: "E2E lead request test message"
        })
      });
      const result = await res.json();
      assert(res.status === 201 || res.status === 200, `Submitting callback lead public route returns success (got ${res.status})`);
      leadId = result.data?._id;
      assert(!!leadId, `Submitted lead has valid ID: ${leadId}`);

      // 2. Fetch leads (requires cookies)
      const getRes = await fetch(`${BASE_URL}/callback`, {
        headers: { Cookie: authCookie }
      });
      const getResult = await getRes.json();
      assert(getRes.status === 200, `Fetching active leads returns 200`);
      const found = getResult.data.find(l => l._id === leadId);
      assert(!!found, "New lead is present in active leads list");

      // 3. Update Status
      const statusRes = await fetch(`${BASE_URL}/callback/${leadId}/status`, {
        method: "PATCH",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: "Contacted" })
      });
      const statusResult = await statusRes.json();
      assert(statusRes.status === 200, "Updating lead status returns 200");
      assert(statusResult.data.status === "Contacted", "Lead status updated to 'Contacted'");

      // 4. Archive Lead
      const archiveRes = await fetch(`${BASE_URL}/callback/${leadId}/archive`, {
        method: "PATCH",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ archived: true })
      });
      const archiveResult = await archiveRes.json();
      assert(archiveRes.status === 200, "Archiving lead returns 200");
      assert(archiveResult.data.archived === true, "Lead archived flag set to true");

      // Cleanup: delete lead
      const delRes = await fetch(`${BASE_URL}/callback/${leadId}`, {
        method: "DELETE",
        headers: { Cookie: authCookie }
      });
      assert(delRes.status === 200, `Cleaned up lead successfully`);
    } catch (err) {
      assert(false, `Leads verification test failed: ${err.message}`);
    }

    // Test 9: Testimonials CRUD
    let testimonialId = null;
    try {
      const res = await fetch(`${BASE_URL}/testimonials`, {
        method: "POST",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: "E2E Reviewer",
          type: "Wedding Couple",
          rating: 5,
          review: "E2E review text",
          image: "/uploads/avatar.png",
          displayOrder: 1,
          active: true
        })
      });
      const result = await res.json();
      assert(res.status === 201 || res.status === 200, "Creating testimonial returns 201/200");
      testimonialId = result.data?._id;
      assert(!!testimonialId, "Testimonial created with ID");

      const delRes = await fetch(`${BASE_URL}/testimonials/${testimonialId}`, {
        method: "DELETE",
        headers: { Cookie: authCookie }
      });
      assert(delRes.status === 200, "Deleting testimonial returns 200");
    } catch (err) {
      assert(false, `Testimonials CRUD test failed: ${err.message}`);
    }

    // Test 10: FAQs CRUD
    let faqId = null;
    try {
      const res = await fetch(`${BASE_URL}/faqs`, {
        method: "POST",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: "E2E Question?",
          answer: "E2E Answer.",
          order: 1,
          active: true
        })
      });
      const result = await res.json();
      assert(res.status === 201 || res.status === 200, "Creating FAQ returns 201/200");
      faqId = result.data?._id;
      assert(!!faqId, "FAQ created with ID");

      const delRes = await fetch(`${BASE_URL}/faqs/${faqId}`, {
        method: "DELETE",
        headers: { Cookie: authCookie }
      });
      assert(delRes.status === 200, "Deleting FAQ returns 200");
    } catch (err) {
      assert(false, `FAQs CRUD test failed: ${err.message}`);
    }

    // Test 11: Gallery CRUD
    let galleryId = null;
    try {
      const res = await fetch(`${BASE_URL}/gallery`, {
        method: "POST",
        headers: {
          Cookie: authCookie,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image: "/uploads/gallery.png",
          alt: "E2E Alt",
          caption: "E2E Caption",
          category: "Wedding",
          order: 1,
          featured: true
        })
      });
      const result = await res.json();
      assert(res.status === 201 || res.status === 200, "Creating gallery item returns 201/200");
      galleryId = result.data?._id;
      assert(!!galleryId, "Gallery item created with ID");

      const delRes = await fetch(`${BASE_URL}/gallery/${galleryId}`, {
        method: "DELETE",
        headers: { Cookie: authCookie }
      });
      assert(delRes.status === 200, "Deleting gallery item returns 200");
    } catch (err) {
      assert(false, `Gallery CRUD test failed: ${err.message}`);
    }

    // Test 12: Activity Logs Generated
    try {
      const res = await fetch(`${BASE_URL}/logs`, {
        headers: { Cookie: authCookie }
      });
      const result = await res.json();
      assert(res.status === 200, "Fetching activity logs returns 200");
      assert(result.data && result.data.length > 0, `Activity logs retrieved successfully (count: ${result.data?.length})`);
    } catch (err) {
      assert(false, `Activity logs test failed: ${err.message}`);
    }

    // Final Tally
    console.log("\n🏁 E2E Testing Complete!");
    console.log(`📊 Result: ${passedCount} Passed, ${failedCount} Failed.`);
    if (failedCount > 0) {
      process.exitCode = 1;
    } else {
      process.exitCode = 0;
    }

  } catch (globalErr) {
    console.error("Global E2E test failure:", globalErr);
    process.exitCode = 1;
  } finally {
    try {
      if (fs.existsSync(testAssetsDir)) {
        fs.rmSync(testAssetsDir, { recursive: true, force: true });
      }
    } catch (cleanupErr) {
      console.error("Cleanup test assets failed:", cleanupErr.message);
    }
    process.exit(process.exitCode || 0);
  }
}

runTests();
