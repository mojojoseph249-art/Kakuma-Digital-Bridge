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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      freelancer_profiles: {
        Row: {
          audio_intro_url: string | null
          bio: string
          completed_count: number
          created_at: string
          display_name: string
          headline: string
          hub_reference_id: string
          id: string
          is_available: boolean
          portfolio_url: string | null
          rate_usd: number
          skill_category: Database["public"]["Enums"]["skill_cat"]
          skills_list: string
          training_hub: Database["public"]["Enums"]["hub"]
          user_id: string
          verification_status: Database["public"]["Enums"]["verif_status"]
        }
        Insert: {
          audio_intro_url?: string | null
          bio: string
          completed_count?: number
          created_at?: string
          display_name: string
          headline: string
          hub_reference_id?: string
          id?: string
          is_available?: boolean
          portfolio_url?: string | null
          rate_usd: number
          skill_category: Database["public"]["Enums"]["skill_cat"]
          skills_list?: string
          training_hub: Database["public"]["Enums"]["hub"]
          user_id: string
          verification_status?: Database["public"]["Enums"]["verif_status"]
        }
        Update: {
          audio_intro_url?: string | null
          bio?: string
          completed_count?: number
          created_at?: string
          display_name?: string
          headline?: string
          hub_reference_id?: string
          id?: string
          is_available?: boolean
          portfolio_url?: string | null
          rate_usd?: number
          skill_category?: Database["public"]["Enums"]["skill_cat"]
          skills_list?: string
          training_hub?: Database["public"]["Enums"]["hub"]
          user_id?: string
          verification_status?: Database["public"]["Enums"]["verif_status"]
        }
        Relationships: []
      }
      payouts: {
        Row: {
          amount_kes: number
          amount_usd: number
          created_at: string
          freelancer_id: string
          id: string
          mpesa_phone: string
          mpesa_reference: string | null
          paid_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
          task_id: string
        }
        Insert: {
          amount_kes: number
          amount_usd: number
          created_at?: string
          freelancer_id: string
          id?: string
          mpesa_phone?: string
          mpesa_reference?: string | null
          paid_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          task_id: string
        }
        Update: {
          amount_kes?: number
          amount_usd?: number
          created_at?: string
          freelancer_id?: string
          id?: string
          mpesa_phone?: string
          mpesa_reference?: string | null
          paid_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          mpesa_phone: string | null
          preferred_language: Database["public"]["Enums"]["lang"]
        }
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          mpesa_phone?: string | null
          preferred_language?: Database["public"]["Enums"]["lang"]
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          mpesa_phone?: string | null
          preferred_language?: Database["public"]["Enums"]["lang"]
        }
        Relationships: []
      }
      submissions: {
        Row: {
          deliverable_link: string | null
          freelancer_id: string
          id: string
          notes: string | null
          review_status: Database["public"]["Enums"]["review_status"]
          reviewer_notes: string | null
          submission_text: string
          submitted_at: string
          task_id: string
        }
        Insert: {
          deliverable_link?: string | null
          freelancer_id: string
          id?: string
          notes?: string | null
          review_status?: Database["public"]["Enums"]["review_status"]
          reviewer_notes?: string | null
          submission_text: string
          submitted_at?: string
          task_id: string
        }
        Update: {
          deliverable_link?: string | null
          freelancer_id?: string
          id?: string
          notes?: string | null
          review_status?: Database["public"]["Enums"]["review_status"]
          reviewer_notes?: string | null
          submission_text?: string
          submitted_at?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_applications: {
        Row: {
          created_at: string
          freelancer_id: string
          freelancer_name: string
          id: string
          note: string
          task_id: string
        }
        Insert: {
          created_at?: string
          freelancer_id: string
          freelancer_name?: string
          id?: string
          note?: string
          task_id: string
        }
        Update: {
          created_at?: string
          freelancer_id?: string
          freelancer_name?: string
          id?: string
          note?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_applications_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          acceptance_criteria: string
          assigned_freelancer_id: string | null
          audio_guide_url: string | null
          budget_usd: number
          category: Database["public"]["Enums"]["skill_cat"]
          client_id: string
          created_at: string
          deadline: string
          description: string
          id: string
          low_bandwidth: boolean
          status: Database["public"]["Enums"]["task_status"]
          title: string
        }
        Insert: {
          acceptance_criteria?: string
          assigned_freelancer_id?: string | null
          audio_guide_url?: string | null
          budget_usd: number
          category: Database["public"]["Enums"]["skill_cat"]
          client_id: string
          created_at?: string
          deadline: string
          description: string
          id?: string
          low_bandwidth?: boolean
          status?: Database["public"]["Enums"]["task_status"]
          title: string
        }
        Update: {
          acceptance_criteria?: string
          assigned_freelancer_id?: string | null
          audio_guide_url?: string | null
          budget_usd?: number
          category?: Database["public"]["Enums"]["skill_cat"]
          client_id?: string
          created_at?: string
          deadline?: string
          description?: string
          id?: string
          low_bandwidth?: boolean
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      verified_talent: {
        Row: {
          audio_intro_url: string | null
          bio: string | null
          completed_count: number | null
          created_at: string | null
          display_name: string | null
          headline: string | null
          id: string | null
          is_available: boolean | null
          portfolio_url: string | null
          rate_usd: number | null
          skill_category: Database["public"]["Enums"]["skill_cat"] | null
          skills_list: string | null
          training_hub: Database["public"]["Enums"]["hub"] | null
          verification_status:
            | Database["public"]["Enums"]["verif_status"]
            | null
        }
        Insert: {
          audio_intro_url?: string | null
          bio?: string | null
          completed_count?: number | null
          created_at?: string | null
          display_name?: string | null
          headline?: string | null
          id?: string | null
          is_available?: boolean | null
          portfolio_url?: string | null
          rate_usd?: number | null
          skill_category?: Database["public"]["Enums"]["skill_cat"] | null
          skills_list?: string | null
          training_hub?: Database["public"]["Enums"]["hub"] | null
          verification_status?:
            | Database["public"]["Enums"]["verif_status"]
            | null
        }
        Update: {
          audio_intro_url?: string | null
          bio?: string | null
          completed_count?: number | null
          created_at?: string | null
          display_name?: string | null
          headline?: string | null
          id?: string | null
          is_available?: boolean | null
          portfolio_url?: string | null
          rate_usd?: number | null
          skill_category?: Database["public"]["Enums"]["skill_cat"] | null
          skills_list?: string | null
          training_hub?: Database["public"]["Enums"]["hub"] | null
          verification_status?:
            | Database["public"]["Enums"]["verif_status"]
            | null
        }
        Relationships: []
      }
    }
    Functions: {
      complete_signup_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "freelancer" | "client" | "admin"
      hub: "SIR" | "JRS" | "Other"
      lang: "en" | "sw" | "so"
      payout_status: "pending" | "paid"
      review_status: "submitted" | "revision_requested" | "approved"
      skill_cat:
        | "data_annotation"
        | "transcription"
        | "coding"
        | "graphic_design"
      task_status: "open" | "in_progress" | "under_review" | "completed"
      verif_status: "pending" | "verified" | "rejected"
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
      app_role: ["freelancer", "client", "admin"],
      hub: ["SIR", "JRS", "Other"],
      lang: ["en", "sw", "so"],
      payout_status: ["pending", "paid"],
      review_status: ["submitted", "revision_requested", "approved"],
      skill_cat: [
        "data_annotation",
        "transcription",
        "coding",
        "graphic_design",
      ],
      task_status: ["open", "in_progress", "under_review", "completed"],
      verif_status: ["pending", "verified", "rejected"],
    },
  },
} as const
