export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      access_logs: {
        Row: {
          action: string
          city: string | null
          country: string | null
          created_at: string
          id: string
          ip_address: string | null
          latitude: number | null
          longitude: number | null
          path: string | null
          region: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          latitude?: number | null
          longitude?: number | null
          path?: string | null
          region?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          latitude?: number | null
          longitude?: number | null
          path?: string | null
          region?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ai_cache: {
        Row: {
          generated_at: string
          key: string
          payload: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          generated_at?: string
          key: string
          payload: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          generated_at?: string
          key?: string
          payload?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          level: string
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          level?: string
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          level?: string
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      business_overrides: {
        Row: {
          business_id: string
          city: string | null
          deleted: boolean
          email: string | null
          hidden: boolean
          industry: string | null
          name: string | null
          phone: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          city?: string | null
          deleted?: boolean
          email?: string | null
          hidden?: boolean
          industry?: string | null
          name?: string | null
          phone?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          city?: string | null
          deleted?: boolean
          email?: string | null
          hidden?: boolean
          industry?: string | null
          name?: string | null
          phone?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      crm_leads: {
        Row: {
          business_name: string
          city: string | null
          contact_email: string | null
          created_at: string
          id: string
          industry: string | null
          notes: string | null
          phone: string | null
          status: string
          updated_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          business_name: string
          city?: string | null
          contact_email?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_id: string
          value?: number
        }
        Update: {
          business_name?: string
          city?: string | null
          contact_email?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      discover_usage: {
        Row: {
          count: number
          month: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          month: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          month?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      guard_action_state: {
        Row: {
          action: string
          attempts: number
          blocked_until: string | null
          last_allowed_at: string | null
          last_violation_at: string | null
          strikes: number
          user_id: string
          window_started: string
        }
        ComputedFields: never
        Insert: {
          action: string
          attempts?: number
          blocked_until?: string | null
          last_allowed_at?: string | null
          last_violation_at?: string | null
          strikes?: number
          user_id: string
          window_started?: string
        }
        Update: {
          action?: string
          attempts?: number
          blocked_until?: string | null
          last_allowed_at?: string | null
          last_violation_at?: string | null
          strikes?: number
          user_id?: string
          window_started?: string
        }
        Relationships: [
          {
            foreignKeyName: "guard_action_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      guard_incidents: {
        Row: {
          action: string
          created_at: string
          id: string
          level: number
          retry_seconds: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          level: number
          retry_seconds: number
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          level?: number
          retry_seconds?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guard_incidents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kvkk_actions: {
        Row: {
          action: string
          actor: string
          created_at: string
          id: string
          note: string | null
          target_user: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor: string
          created_at?: string
          id?: string
          note?: string | null
          target_user: string
        }
        Update: {
          action?: string
          actor?: string
          created_at?: string
          id?: string
          note?: string | null
          target_user?: string
        }
        Relationships: []
      }
      moderator_notifications: {
        Row: {
          body: string
          channels: string[]
          created_at: string
          id: string
          moderator_id: string
          read_at: string | null
          thread_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          channels?: string[]
          created_at?: string
          id?: string
          moderator_id: string
          read_at?: string | null
          thread_id?: string | null
          title: string
        }
        Update: {
          body?: string
          channels?: string[]
          created_at?: string
          id?: string
          moderator_id?: string
          read_at?: string | null
          thread_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderator_notifications_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      moderator_support_assignments: {
        Row: {
          category: string
          moderator_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          moderator_id: string
          updated_at?: string
        }
        Update: {
          category?: string
          moderator_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderator_support_assignments_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_orders: {
        Row: {
          addon_pack: string | null
          amount_try: number
          created_at: string
          failed_reason: string | null
          id: string
          merchant_oid: string
          provider: string
          provider_order_id: string | null
          refund_checked_at: string | null
          refunded_at: string | null
          status: string
          tier: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          addon_pack?: string | null
          amount_try: number
          created_at?: string
          failed_reason?: string | null
          id?: string
          merchant_oid: string
          provider?: string
          provider_order_id?: string | null
          refund_checked_at?: string | null
          refunded_at?: string | null
          status?: string
          tier: string
          updated_at?: string
          user_id: string
        }
        Update: {
          addon_pack?: string | null
          amount_try?: number
          created_at?: string
          failed_reason?: string | null
          id?: string
          merchant_oid?: string
          provider?: string
          provider_order_id?: string | null
          refund_checked_at?: string | null
          refunded_at?: string | null
          status?: string
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      private_config: {
        Row: {
          created_at: string
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          company: string | null
          created_at: string
          full_name: string | null
          id: string
          kvkk_accepted_at: string | null
          kvkk_version: string | null
          phone: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          company?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          kvkk_accepted_at?: string | null
          kvkk_version?: string | null
          phone?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          company?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          kvkk_accepted_at?: string | null
          kvkk_version?: string | null
          phone?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      radar_business_unlocks: {
        Row: {
          created_at: string
          month: string
          place_id: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          month: string
          place_id: string
          source: string
          user_id: string
        }
        Update: {
          created_at?: string
          month?: string
          place_id?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_business_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_credit_transactions: {
        Row: {
          amount: number
          created_at: string
          id: string
          month: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id: string
          month: string
          source: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          month?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_credit_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_monthly_usage: {
        Row: {
          count: number
          month: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          month: string
          user_id: string
        }
        Update: {
          count?: number
          month?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_monthly_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          bucket: string
          count: number
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          count?: number
          user_id: string
          window_start: string
        }
        Update: {
          bucket?: string
          count?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          tier: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          tier?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          author_id: string | null
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
        }
        Update: {
          author_id?: string | null
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_threads: {
        Row: {
          assigned_to: string | null
          category: string
          created_at: string
          guest_key: string | null
          id: string
          last_message_at: string
          status: string
          subject: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          guest_key?: string | null
          id?: string
          last_message_at?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string
          created_at?: string
          guest_key?: string | null
          id?: string
          last_message_at?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_credits: {
        Row: {
          roam_credits: number
          roam_debt: number
          scan_credits: number
          scan_debt: number
          updated_at: string
          user_id: string
          view_credits: number
          view_debt: number
        }
        ComputedFields: never
        Insert: {
          roam_credits?: number
          roam_debt?: number
          scan_credits?: number
          scan_debt?: number
          updated_at?: string
          user_id: string
          view_credits?: number
          view_debt?: number
        }
        Update: {
          roam_credits?: number
          roam_debt?: number
          scan_credits?: number
          scan_debt?: number
          updated_at?: string
          user_id?: string
          view_credits?: number
          view_debt?: number
        }
        Relationships: []
      }
      user_notification_preferences: {
        Row: {
          announcements_enabled: boolean
          staff_alerts_enabled: boolean
          support_replies_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcements_enabled?: boolean
          staff_alerts_enabled?: boolean
          support_replies_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          announcements_enabled?: boolean
          staff_alerts_enabled?: boolean
          support_replies_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          thread_id: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          thread_id?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          thread_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notifications_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_kvkk: { Args: { _version: string }; Returns: undefined }
      addon_pack_amounts: {
        Args: { _pack: string }
        Returns: Record<string, unknown>
      }
      apply_paid_order: { Args: { _merchant_oid: string }; Returns: undefined }
      approve_order: { Args: { _merchant_oid: string }; Returns: undefined }
      can_handle_support: { Args: { _category: string }; Returns: boolean }
      check_action_guard: { Args: { _action: string }; Returns: Json }
      check_rate_limit: {
        Args: {
          _bucket: string
          _max: number
          _user: string
          _window_seconds: number
        }
        Returns: boolean
      }
      consume_discover_businesses: {
        Args: { _place_ids: string[] }
        Returns: Json
      }
      consume_discover_view: { Args: Record<PropertyKey, never>; Returns: Json }
      consume_radar_businesses: {
        Args: { _place_ids: string[] }
        Returns: Json
      }
      get_business_overrides: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_id: string
          city: string
          deleted: boolean
          email: string
          hidden: boolean
          industry: string
          name: string
          phone: string
        }[]
      }
      get_business_visibility: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_id: string
          deleted: boolean
          hidden: boolean
        }[]
      }
      get_my_radar_credits: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_tier: { Args: Record<PropertyKey, never>; Returns: string }
      grant_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _target: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      kvkk_account_email: {
        Args: { _target: string }
        Returns: {
          email: string
          email_confirmed_at: string
        }[]
      }
      kvkk_correct_profile: {
        Args: {
          _city: string
          _company: string
          _full_name: string
          _note: string
          _phone: string
          _target: string
          _website: string
        }
        Returns: undefined
      }
      kvkk_erase_user: {
        Args: { _note: string; _target: string }
        Returns: undefined
      }
      kvkk_log_action: {
        Args: { _action: string; _target: string }
        Returns: undefined
      }
      list_moderator_targets: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          last_seen: string
          phone: string
          user_id: string
        }[]
      }
      request_beta_role: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reverse_refunded_addon_order: {
        Args: { _merchant_oid: string; _reason: string }
        Returns: Json
      }
      revoke_beta_role: { Args: Record<PropertyKey, never>; Returns: undefined }
      revoke_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _target: string
        }
        Returns: undefined
      }
      set_user_tier: {
        Args: { _target: string; _tier: string }
        Returns: undefined
      }
      support_account_verification: {
        Args: { _user_ids: string[] }
        Returns: {
          user_id: string
          verified: boolean
        }[]
      }
      support_transition: {
        Args: { _action: string; _text?: string; _thread_id: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "beta"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user", "beta"],
    },
  },
} as const
