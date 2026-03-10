// TypeBox validation runner — compiles schemas and validates data at runtime
// Uses TypeCompiler for fast pre-compiled validators (cached per schema)
// Returns { ok, value } on success or { ok, errors[] } on failure
// TODO: implement ValidationRunner.validate(schema, data) using @sinclair/typebox/compiler
