# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added
- **Swagger Documentation**: Added OpenAPI 3.0 specs and Swagger UI at `/api-docs`.
- **Security Hardening**:
    - Removed CSRF bypass for VTON routes.
    - Added Joi environment variable validation.
    - Updated rate limits to 150/min.
- **Backend Testing**: Added unit tests for `vtonJobService`, `cleanupService`, and `authMiddleware`.
- **Code Quality**:
    - Centralized constants in `config/constants.js`.
    - Refactored `vtonService.js` and `cleanupService.js`.
    - Added JSDoc types.

### Changed
- **Architecture**: Separated VTON logic into `vtonController.js` and `vtonJobService.js` (Services/Controller pattern).
- **Cleanup Service**: Migrated to `fs/promises` for robust async handling.
- **Error Handling**: Standardized production error masking.

### Fixed
- Fixed `auth.test.js` failure related to token property name.
- Fixed `health.test.js` output matching.

## [1.0.0] - Initial Release
- Core Virtual Try-On functionality (Person + Garment upload).
- Asynchronous Job Queue with Polling.
- User Authentication & history.
- Admin Stats Dashboard.
