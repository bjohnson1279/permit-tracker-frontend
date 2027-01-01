import { render, screen } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import App from './App';
import { GET_PERMITS } from './graphql/queries';

const permit = {
  id: '1',
  permitId: 'ENV-001',
  projectName: 'River Cleanup',
  applicant: 'Acme',
  issueDate: '2026-01-15',
  status: 'Approved',
};

const renderApp = (permits) =>
  render(
    <MockedProvider
      mocks={[{ request: { query: GET_PERMITS }, result: { data: { permits } } }]}
      addTypename={false}
    >
      <App />
    </MockedProvider>
  );

test('lists permits on the home page', async () => {
  renderApp([permit]);

  expect(screen.getByRole('link', { name: 'Permit Tracker' })).toBeInTheDocument();
  expect(await screen.findByText('River Cleanup')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View' })).toHaveAttribute('href', '/permit/1');
});

test('shows a message when there are no permits', async () => {
  renderApp([]);

  expect(await screen.findByText(/no permits found/i)).toBeInTheDocument();
});
