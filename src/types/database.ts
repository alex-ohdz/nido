/**
 * Database types generated from Supabase schema v2.0
 * This file provides type-safe access to database tables
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          avatar: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          avatar?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          avatar?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      persons: {
        Row: {
          id: string
          user_id: string
          name: string
          is_default: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          is_default?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          is_default?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "persons_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      accounts: {
        Row: {
          id: string
          user_id: string
          name: string
          type: Database['public']['Enums']['account_type']
          current_balance: number
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: Database['public']['Enums']['account_type']
          current_balance?: number
          status?: 'active' | 'inactive'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: Database['public']['Enums']['account_type']
          current_balance?: number
          status?: 'active' | 'inactive'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      categories: {
        Row: {
          id: string
          user_id: string | null
          name: string
          type: Database['public']['Enums']['category_type']
          icon: string
          is_system: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          name: string
          type: Database['public']['Enums']['category_type']
          icon?: string
          is_system?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          name?: string
          type?: Database['public']['Enums']['category_type']
          icon?: string
          is_system?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          account_id: string
          category_id: string
          person_id: string | null
          description: string
          amount: number
          type: Database['public']['Enums']['transaction_type']
          payment_method: string | null
          status: Database['public']['Enums']['transaction_status']
          date: string
          note: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          account_id: string
          category_id: string
          person_id?: string | null
          description: string
          amount: number
          type: Database['public']['Enums']['transaction_type']
          payment_method?: string | null
          status?: Database['public']['Enums']['transaction_status']
          date?: string
          note?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          account_id?: string
          category_id?: string
          person_id?: string | null
          description?: string
          amount?: number
          type?: Database['public']['Enums']['transaction_type']
          payment_method?: string | null
          status?: Database['public']['Enums']['transaction_status']
          date?: string
          note?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_person_id_fkey"
            columns: ["person_id"]
            referencedRelation: "persons"
            referencedColumns: ["id"]
          }
        ]
      }
      budgets: {
        Row: {
          id: string
          user_id: string
          category_id: string
          month: string
          monthly_limit: number
          spent: number
          status: Database['public']['Enums']['budget_status']
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id: string
          month: string
          monthly_limit: number
          spent?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string
          month?: string
          monthly_limit?: number
          spent?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budgets_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_category_id_fkey"
            columns: ["category_id"]
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ]
      }
      savings_goals: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          target: number | null
          accumulated: number
          due_date: string | null
          priority: Database['public']['Enums']['priority_level']
          icon: string
          completed: boolean
          completed_at: string | null
          pinned: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          target?: number | null
          accumulated?: number
          due_date?: string | null
          priority?: Database['public']['Enums']['priority_level']
          icon?: string
          completed?: boolean
          completed_at?: string | null
          pinned?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          target?: number | null
          accumulated?: number
          due_date?: string | null
          priority?: Database['public']['Enums']['priority_level']
          icon?: string
          completed?: boolean
          completed_at?: string | null
          pinned?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "savings_goals_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      savings_transactions: {
        Row: {
          id: string
          user_id: string
          goal_id: string
          account_id: string
          amount: number
          date: string
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          goal_id: string
          account_id: string
          amount: number
          date?: string
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          goal_id?: string
          account_id?: string
          amount?: number
          date?: string
          note?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "savings_transactions_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_transactions_goal_id_fkey"
            columns: ["goal_id"]
            referencedRelation: "savings_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_transactions_account_id_fkey"
            columns: ["account_id"]
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          }
        ]
      }
      settings: {
        Row: {
          id: string
          user_id: string
          currency: string
          language: string
          budget_cycle: Database['public']['Enums']['budget_cycle']
          theme: Database['public']['Enums']['theme_preference']
          auto_categorize: boolean
          notification_email: boolean
          notification_push: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          currency?: string
          language?: string
          budget_cycle?: Database['public']['Enums']['budget_cycle']
          theme?: Database['public']['Enums']['theme_preference']
          auto_categorize?: boolean
          notification_email?: boolean
          notification_push?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          currency?: string
          language?: string
          budget_cycle?: Database['public']['Enums']['budget_cycle']
          theme?: Database['public']['Enums']['theme_preference']
          auto_categorize?: boolean
          notification_email?: boolean
          notification_push?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "settings_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      recalculate_account_balance: {
        Args: {
          account_uuid: string
        }
        Returns: number
      }
    }
    Enums: {
      account_type: 'bank' | 'cash' | 'credit_card' | 'wallet' | 'savings'
      transaction_type: 'income' | 'expense'
      transaction_status: 'completed' | 'pending'
      category_type: 'income' | 'expense' | 'both'
      priority_level: 'high' | 'medium' | 'low'
      budget_status: 'ok' | 'warning' | 'exceeded'
      budget_cycle: 'monthly' | 'weekly' | 'biweekly'
      theme_preference: 'auto' | 'light' | 'dark'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
