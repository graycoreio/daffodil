# @daffodil/driver

The `@daffodil/driver` package provides core driver interfaces, models, and utilities for integrating Daffodil with various ecommerce platforms.

## Available drivers

- **[Magento/MageOS](/libs/driver/guides/magento.md)** - GraphQL integration with Magento 2.x and MageOS
- **Shopify** - GraphQL integration with Shopify Storefront API
- **In-Memory** - Mock driver with fake data for testing and development

## Builders

- [Fragment introspection](/libs/driver/guides/fragment-introspection.md): generate the possible types of any GraphQL schema for Apollo Client.
- [Schema types](/libs/driver/guides/schema-types.md): generate the TypeScript types of any GraphQL schema.

## What's included

This package contains:
- Driver interface definitions and models
- HTTP client caching utilities
- Error handling for driver operations
- Configuration utilities for platform-specific drivers

