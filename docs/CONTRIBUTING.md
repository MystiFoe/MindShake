# Contributing to MindShake AI 🤝

We welcome intelligence contributions from the MigSak network.

## Branching Strategy
- `main`: Production-ready code.
- `staging`: Integration testing for new clusters.
- `feat/feature-name`: Specific feature development.

## Code Standards
- **Strict Typing**: All new components and services must be fully typed in TypeScript.
- **Performance-First**: Use `useMemo` and `useCallback` for expensive computations. Avoid unnecessary re-renders.
- **Security**: Never log raw PII. Ensure all API calls use the `apiClient` wrapper.
- **Aesthetics**: Follow the MigSak "Vault" design language: glass-morphism, dark slate foundations, and indigo accents.

## Submission Process
1. Fork the repository.
2. Create your feature branch.
3. Ensure `npm run build` passes with zero warnings.
4. Submit a Pull Request with a clear summary of neural changes.
5. Await CTO approval.
