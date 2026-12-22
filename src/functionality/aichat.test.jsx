import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import ChatApp from './aichat';
import Functionality from './funchome';
import { chatService } from '../api/chatService';
import { creditsService } from '../api/creditsService';
import { useSubscriptionData } from '../subscription/useSubscriptionData';

jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }), { virtual: true });
jest.mock('../layout/InternalAppShell.jsx', () => ({ children }) => children);
jest.mock('../api/chatService', () => ({
  chatService: { listChats: jest.fn(), createChat: jest.fn() },
}));
jest.mock('../api/creditsService', () => ({ creditsService: { getWallet: jest.fn() } }));
jest.mock('../subscription/useSubscriptionData', () => ({ useSubscriptionData: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
  HTMLElement.prototype.scrollIntoView = jest.fn();
  chatService.listChats.mockResolvedValue({ chats: [], total: 0, limit: 20, offset: 0 });
  creditsService.getWallet.mockResolvedValue({ balance: 0 });
});

test('renders user messages and AI responses from chat history', async () => {
  useSubscriptionData.mockReturnValue({
    tier: 'free', isLoading: false, canUseFeature: feature => feature === 'generate_post',
  });
  chatService.listChats.mockResolvedValue({
    chats: [
      { id: 1, user_message: 'First question', ai_response: 'First answer' },
      { id: 2, user_message: 'Second question', ai_response: 'Second answer' },
    ],
    total: 2, limit: 20, offset: 0,
  });

  render(<ChatApp />);

  expect(await screen.findByText('First answer')).toBeInTheDocument();
  expect(screen.getByText('First question')).toBeInTheDocument();
  expect(screen.getByText('Second question')).toBeInTheDocument();
  expect(screen.getByText('Second answer')).toBeInTheDocument();
  expect(chatService.createChat).not.toHaveBeenCalled();
});

test('enables chat only when generate_post is entitled', async () => {
  const canUseFeature = jest.fn(feature => feature === 'generate_post');
  useSubscriptionData.mockReturnValue({
    tier: 'free', creditsBalance: 10, usageSummary: {}, isLoading: false, canUseFeature,
  });

  render(<ChatApp />);

  await waitFor(() => expect(chatService.listChats).toHaveBeenCalled());
  expect(canUseFeature).toHaveBeenCalledWith('generate_post');
  expect(screen.getByPlaceholderText('Type a message...')).toBeEnabled();
  expect(await screen.findByText('0')).toBeInTheDocument();
  expect(screen.queryByText(/messages remaining/i)).not.toBeInTheDocument();
});

test('locks chat when generate_post is not entitled', async () => {
  useSubscriptionData.mockReturnValue({
    tier: 'free', creditsBalance: 10, usageSummary: {}, isLoading: false,
    canUseFeature: () => false,
  });

  render(<ChatApp />);

  expect(await screen.findByText('0')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Upgrade your plan to send AI messages.')).toBeDisabled();
  expect(chatService.listChats).not.toHaveBeenCalled();
});

test('unlocks the AI Chat module for generate_post entitlement', () => {
  useSubscriptionData.mockReturnValue({
    isLoading: false, canUseFeature: feature => feature === 'generate_post',
  });

  render(<Functionality />);

  const module = screen.getByText('AI Chat Assistant').closest('article');
  expect(within(module).getByRole('button', { name: 'Open module' })).toBeEnabled();
});

test('shows an insufficient credits error returned by the backend', async () => {
  useSubscriptionData.mockReturnValue({
    tier: 'free', creditsBalance: 0, usageSummary: {}, isLoading: false,
    canUseFeature: feature => feature === 'generate_post',
  });
  chatService.createChat.mockRejectedValue(new Error('You have insufficient credits to complete this action.'));

  render(<ChatApp />);
  await waitFor(() => expect(chatService.listChats).toHaveBeenCalled());
  fireEvent.change(screen.getByPlaceholderText('Type a message...'), { target: { value: 'Hello' } });
  fireEvent.keyPress(screen.getByPlaceholderText('Type a message...'), { key: 'Enter', code: 'Enter', charCode: 13 });

  expect(await screen.findByRole('alert')).toHaveTextContent('insufficient credits');
  await waitFor(() => expect(creditsService.getWallet).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(screen.getByPlaceholderText('Type a message...')).toBeEnabled());
});