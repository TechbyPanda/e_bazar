# API tests fail with "Instance failed to start within 10000ms"

- **Symptom:** `npm run verify` failed: 9 API test files stopped before their first test. The same tests passed when run
  alone.
- **Cause:** every test file started its own in-memory MongoDB. With 9 such files, plus the web tests running next to them,
  they all started at once and none was ready within the 10 seconds allowed.
- **Fix:** one MongoDB for the whole run (`apps/api/src/test/globalSetup.ts`), and a separate database per test file.
- **Lesson:** when tests fail only together, look at what they share: processor, memory, ports. A longer timeout would have
  hidden it until the next few test files.
