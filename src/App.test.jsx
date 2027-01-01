import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MockedProvider } from '@apollo/client/testing';
import App from './App';
import { ADD_PERMIT_MUTATION, DELETE_PERMIT_MUTATION, UPDATE_PERMIT_MUTATION } from './graphql/mutations';
import { GET_PERMITS, GET_PERMIT_BY_ID } from './graphql/queries';

const permit = {
  id: '1',
  permitId: 'ENV-001',
  projectName: 'River Cleanup',
  applicant: 'Acme',
  issueDate: '2026-01-15',
  status: 'Approved',
};

const details = { ...permit, description: 'Remove debris' };

const listOf = (permits) => ({ request: { query: GET_PERMITS }, result: { data: { permits } } });
const detailsOf = (result) => ({
  request: { query: GET_PERMIT_BY_ID, variables: { id: '1' } },
  result: { data: { permit: result } },
});

const renderAt = (path, mocks) => {
  window.history.pushState({}, '', path);
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <App />
    </MockedProvider>
  );
};
const renderApp = (permits) => renderAt('/', [listOf(permits)]);

const original = { alert: window.alert, confirm: window.confirm };
let alerts;
beforeEach(() => {
  alerts = [];
  window.alert = (message) => alerts.push(message);
});
afterEach(() => Object.assign(window, original));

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

test('shows an error when the list cannot be loaded', async () => {
  renderAt('/', [{ request: { query: GET_PERMITS }, error: new Error('offline') }]);

  expect(await screen.findByText('Error loading permits: offline')).toBeInTheDocument();
});

test('opens the details of a permit from the list', async () => {
  renderAt('/', [listOf([permit]), detailsOf(details)]);
  userEvent.click(await screen.findByRole('link', { name: 'View' }));

  expect(await screen.findByText('Remove debris')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/permit/1');
});

test('says so when a permit does not exist', async () => {
  renderAt('/permit/1', [detailsOf(null)]);

  expect(await screen.findByText('Permit not found.')).toBeInTheDocument();
});

test('adds a permit and returns to the list', async () => {
  const variables = {
    permitId: 'ENV-002',
    projectName: 'Well',
    applicant: 'Beta',
    issueDate: '2026-02-01',
    status: 'Issued',
    description: '',
  };
  renderAt('/add', [
    { request: { query: ADD_PERMIT_MUTATION, variables }, result: { data: { addPermit: { id: '2', ...variables } } } },
    listOf([permit]),
  ]);
  userEvent.type(screen.getByLabelText('Permit ID:'), 'ENV-002');
  userEvent.type(screen.getByLabelText('Project Name:'), 'Well');
  userEvent.type(screen.getByLabelText('Applicant:'), 'Beta');
  userEvent.type(screen.getByLabelText('Issue Date:'), '2026-02-01');
  userEvent.selectOptions(screen.getByLabelText('Status:'), 'Issued');
  userEvent.click(screen.getByRole('button', { name: 'Add Permit' }));

  expect(await screen.findByText('River Cleanup')).toBeInTheDocument();
  expect(alerts).toEqual(['Permit added successfully!']);
});

test('edits a permit starting from its current values', async () => {
  const { id, ...fields } = details;
  const updated = { ...fields, projectName: 'River Cleanup II' };
  renderAt('/edit/1', [
    detailsOf(details),
    {
      request: { query: UPDATE_PERMIT_MUTATION, variables: { id, ...updated } },
      result: { data: { updatePermit: { id, ...updated } } },
    },
    detailsOf({ id, ...updated }),
  ]);
  const name = await screen.findByLabelText('Project Name:');
  await waitFor(() => expect(name).toHaveValue('River Cleanup'));
  userEvent.type(name, ' II');
  userEvent.click(screen.getByRole('button', { name: 'Update Permit' }));

  expect(await screen.findByText('Permit Details')).toBeInTheDocument();
  expect(alerts).toEqual(['Permit updated successfully!']);
});

test('deletes a permit only after confirmation', async () => {
  renderAt('/', [
    listOf([permit]),
    { request: { query: DELETE_PERMIT_MUTATION, variables: { id: '1' } }, result: { data: { deletePermit: true } } },
    listOf([]),
  ]);
  const button = await screen.findByRole('button', { name: 'Delete' });
  window.confirm = () => false;
  userEvent.click(button);
  expect(screen.getByText('River Cleanup')).toBeInTheDocument();

  window.confirm = () => true;
  userEvent.click(button);
  expect(await screen.findByText(/no permits found/i)).toBeInTheDocument();
  expect(alerts).toEqual(['Permit deleted successfully!']);
});
