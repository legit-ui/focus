/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'meeting' | 'task' | 'update';
}

export interface Plan {
  id: string;
  title: string;
  date: string;
  time: string;
  priority: 'low' | 'medium' | 'high';
  remindMe: boolean;
  repeat?: 'none' | 'daily';
}

export interface LearningStep {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'locked';
  resources?: string[];
  tags?: string[];
}

export interface UserProfile {
  name: string;
  photo: string;
}

export type Screen = 'dashboard' | 'notifications' | 'new-plan' | 'settings' | 'path' | 'explore' | 'learning-materials' | 'calendar';
