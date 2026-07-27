# Optimist — Full-Stack AI Developer Internship

## Overview
Aniruddha Saini is a Full-Stack AI Developer Intern at Optimist (June 2026 – Present).
He owns production work on the Optimist Smart AC Dashboard — a real-time fleet
monitoring and analytics platform covering live telemetry for 7,700+ AC units.

## Problem
Optimist AC had no real-time visibility into unit performance. The previous system
only showed raw registration counts, and diagnosing issues required manually
downloading logs for individual units. Fleet-wide monitoring across thousands of
units was effectively impossible.

## What He Built
Aniruddha built the Smart AC Dashboard end to end — frontend, backend, database,
and deployment. It replaced the legacy registration-only dashboard with a visual
analytics interface showing graphs and charts for:

- Time to cool
- Time to set-point
- Energy efficiency
- Usage per mode
- Live fleet health

The platform now covers live telemetry for 7,700+ AC units.

## Data Pipeline
He engineered an automated ingestion pipeline that pulls live telemetry every
10 minutes per unit into PostgreSQL with TimescaleDB, enabling efficient
time-series queries at fleet scale.

## AI / LLM Layer
He integrated an LLM-powered diagnostic layer that generates structured HVAC
health assessments for each unit. He also built a natural-language query
interface that turns questions like "show offline devices in Chennai" into typed
API calls via function calling — so managers can interrogate the fleet in plain
English instead of writing filters by hand.

## Product Surfaces
He designed interfaces for:

- Telemetry logs
- Historical event tracking
- Service lifecycle management
- A live fleet health console powered by Redis-cached scores for instant load

## Additional Work
Independently, he built and deployed a separate invoice tracking web app to
centralize invoice tracking and streamline workflows for the finance team.

## Stack
Next.js, TypeScript, PostgreSQL, TimescaleDB, Redis, LLM function calling,
fleet analytics, time-series ingestion.
