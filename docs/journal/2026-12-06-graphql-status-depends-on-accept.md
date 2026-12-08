# GraphQL's status code for a bad query depends on the Accept header

**Date:** 2026-12-06 · **Milestone:** M11 · **Area:** Backend · **Tags:** graphql, http, yoga, testing

## What happened

The spec said a query with an unknown field (`{ products { colour } }`) returns `400`. The test got `200`
with an `errors` array, from GraphQL Yoga 6.1.1.

## Root cause

The GraphQL-over-HTTP spec ties the status to the media type the client accepts. With
`Accept: application/graphql-response+json` a query that can't run gets `400`. With `application/json`
(or no `Accept`, as Supertest and `fetch` send by default) it gets `200`, so older clients that only read
the body still see the errors. The spec had been written from memory, not from the installed library.

## Fix

Checked each `Accept` value against the real app, corrected the M11 contract, and made the test assert
both cases (`products.graphql.test.ts`).

## Lesson

Check a library's HTTP behaviour (status codes, headers) against the installed version before writing it
into a contract.

## Interview angle

A test caught a wrong assumption in our API contract. Instead of bending the test, I probed the real
server with each Accept header, found the GraphQL-over-HTTP rule behind it, and fixed the contract so the
docs, tests and server agree.

[← All entries](README.md)
