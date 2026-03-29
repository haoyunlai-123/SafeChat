import React from 'react';
import styled from '@emotion/styled';
import moment from 'moment';
import { Message as MessageType } from '../types';

const MessageContainer = styled.div<{ isSystem: boolean }>`
  display: flex;
  flex-direction: ${props => props.isSystem ? 'column' : 'row'};
  align-items: ${props => props.isSystem ? 'center' : 'flex-start'};
  margin-bottom: 12px;
  padding: 0 16px;
`;

const SystemMessage = styled.div`
  background-color: #f0f0f0;
  padding: 8px 16px;
  border-radius: 16px;
  font-size: 14px;
  color: #666;
  text-align: center;
  max-width: 80%;
`;

const UserMessage = styled.div<{ isOwn: boolean }>`
  display: flex;
  flex-direction: ${props => props.isOwn ? 'row-reverse' : 'row'};
  align-items: flex-start;
  max-width: 70%;
`;

const Avatar = styled.div<{ isOwn: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: ${props => props.isOwn ? '#646cff' : '#94a3b8'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  font-weight: 500;
  margin: 0 8px;
`;

const MessageContent = styled.div<{ isOwn: boolean }>`
  background-color: ${props => props.isOwn ? '#646cff' : '#e2e8f0'};
  color: ${props => props.isOwn ? 'white' : '#333'};
  padding: 10px 14px;
  border-radius: ${props => props.isOwn ? '18px 4px 18px 18px' : '4px 18px 18px 18px'};
  word-wrap: break-word;
`;

const MessageHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 4px;
  font-size: 12px;
`;

const Nickname = styled.span`
  font-weight: 500;
  margin-right: 8px;
`;

const Timestamp = styled.span`
  color: #94a3b8;
  font-size: 11px;
`;

const MessageText = styled.div`
  font-size: 14px;
  line-height: 1.4;
`;

interface MessageProps {
  message: MessageType;
  currentUser?: string;
}

const Message: React.FC<MessageProps> = ({ message, currentUser }) => {
  const isSystem = message.type === 'system';
  const isOwn = !isSystem && message.nickname === currentUser;

  if (isSystem) {
    return (
      <MessageContainer isSystem={true}>
        <SystemMessage>
          {message.content}
          <Timestamp>{moment(message.timestamp).format('HH:mm')}</Timestamp>
        </SystemMessage>
      </MessageContainer>
    );
  }

  return (
    <MessageContainer isSystem={false}>
      <UserMessage isOwn={isOwn}>
        <Avatar isOwn={isOwn}>
          {message.nickname.charAt(0).toUpperCase()}
        </Avatar>
        <div>
          <MessageHeader>
            <Nickname>{message.nickname}</Nickname>
            <Timestamp>{moment(message.timestamp).format('HH:mm')}</Timestamp>
          </MessageHeader>
          <MessageContent isOwn={isOwn}>
            <MessageText>{message.content}</MessageText>
          </MessageContent>
        </div>
      </UserMessage>
    </MessageContainer>
  );
};

export default Message;