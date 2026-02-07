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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      classes: {
        Row: {
          class_name: string
          created_at: string
          grade: string
          id: string
          notes: string | null
          student_count: number | null
          subject: string
          teacher_id: string
          updated_at: string
        }
        Insert: {
          class_name: string
          created_at?: string
          grade: string
          id?: string
          notes?: string | null
          student_count?: number | null
          subject: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          class_name?: string
          created_at?: string
          grade?: string
          id?: string
          notes?: string | null
          student_count?: number | null
          subject?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      cluster_assignments: {
        Row: {
          cluster_id: string
          created_at: string
          crp_user_id: string
          id: string
        }
        Insert: {
          cluster_id: string
          created_at?: string
          crp_user_id: string
          id?: string
        }
        Update: {
          cluster_id?: string
          created_at?: string
          crp_user_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cluster_assignments_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "clusters"
            referencedColumns: ["id"]
          },
        ]
      }
      clusters: {
        Row: {
          block: string | null
          created_at: string
          district: string | null
          id: string
          name: string
        }
        Insert: {
          block?: string | null
          created_at?: string
          district?: string | null
          id?: string
          name: string
        }
        Update: {
          block?: string | null
          created_at?: string
          district?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      community_script_ratings: {
        Row: {
          created_at: string
          id: string
          shared_script_id: string
          teacher_id: string
          worked: boolean
        }
        Insert: {
          created_at?: string
          id?: string
          shared_script_id: string
          teacher_id: string
          worked: boolean
        }
        Update: {
          created_at?: string
          id?: string
          shared_script_id?: string
          teacher_id?: string
          worked?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "community_script_ratings_shared_script_id_fkey"
            columns: ["shared_script_id"]
            isOneToOne: false
            referencedRelation: "shared_scripts"
            referencedColumns: ["id"]
          },
        ]
      }
      interventions: {
        Row: {
          class_id: string | null
          created_at: string
          do_action: string
          id: string
          say_script: string
          situation: string
          task_activity: string
          teacher_id: string
          worked: boolean | null
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          do_action: string
          id?: string
          say_script: string
          situation: string
          task_activity: string
          teacher_id: string
          worked?: boolean | null
        }
        Update: {
          class_id?: string | null
          created_at?: string
          do_action?: string
          id?: string
          say_script?: string
          situation?: string
          task_activity?: string
          teacher_id?: string
          worked?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "interventions_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      offline_cache: {
        Row: {
          do_action: string
          grade: string | null
          id: string
          language: string | null
          say_script: string
          scenario_key: string
          situation: string
          subject: string | null
          task_activity: string
          updated_at: string
        }
        Insert: {
          do_action: string
          grade?: string | null
          id?: string
          language?: string | null
          say_script: string
          scenario_key: string
          situation: string
          subject?: string | null
          task_activity: string
          updated_at?: string
        }
        Update: {
          do_action?: string
          grade?: string | null
          id?: string
          language?: string | null
          say_script?: string
          scenario_key?: string
          situation?: string
          subject?: string | null
          task_activity?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      shared_scripts: {
        Row: {
          created_at: string
          do_action: string
          grade_range: string | null
          id: string
          say_script: string
          situation_pattern: string
          subject: string | null
          task_activity: string
          times_used: number | null
          upvotes: number | null
        }
        Insert: {
          created_at?: string
          do_action: string
          grade_range?: string | null
          id?: string
          say_script: string
          situation_pattern: string
          subject?: string | null
          task_activity: string
          times_used?: number | null
          upvotes?: number | null
        }
        Update: {
          created_at?: string
          do_action?: string
          grade_range?: string | null
          id?: string
          say_script?: string
          situation_pattern?: string
          subject?: string | null
          task_activity?: string
          times_used?: number | null
          upvotes?: number | null
        }
        Relationships: []
      }
      teacher_clusters: {
        Row: {
          cluster_id: string
          created_at: string
          id: string
          teacher_user_id: string
        }
        Insert: {
          cluster_id: string
          created_at?: string
          id?: string
          teacher_user_id: string
        }
        Update: {
          cluster_id?: string
          created_at?: string
          id?: string
          teacher_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_clusters_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "clusters"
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
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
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
      find_community_scripts: {
        Args: { _grade?: string; _search_terms: string[]; _subject?: string }
        Returns: {
          do_action: string
          grade_range: string
          id: string
          say_script: string
          situation_pattern: string
          subject: string
          success_count: number
          success_rate: number
          task_activity: string
          times_used: number
          total_ratings: number
        }[]
      }
      get_cluster_common_struggles:
        | {
            Args: never
            Returns: {
              grade: string
              occurrence_count: number
              situation_pattern: string
              subject: string
              success_rate: number
            }[]
          }
        | {
            Args: { _crp_user_id: string }
            Returns: {
              grade: string
              occurrence_count: number
              situation_pattern: string
              subject: string
              success_rate: number
            }[]
          }
      get_cluster_intervention_stats:
        | {
            Args: never
            Returns: {
              cluster_id: string
              cluster_name: string
              failed_interventions: number
              success_rate: number
              successful_interventions: number
              teacher_count: number
              total_interventions: number
              unrated_interventions: number
            }[]
          }
        | {
            Args: { _crp_user_id: string }
            Returns: {
              cluster_id: string
              cluster_name: string
              failed_interventions: number
              success_rate: number
              successful_interventions: number
              teacher_count: number
              total_interventions: number
              unrated_interventions: number
            }[]
          }
      get_cluster_time_patterns:
        | {
            Args: never
            Returns: {
              day_of_week: number
              hour_of_day: number
              intervention_count: number
            }[]
          }
        | {
            Args: { _crp_user_id: string }
            Returns: {
              day_of_week: number
              hour_of_day: number
              intervention_count: number
            }[]
          }
      get_crp_cluster_ids: { Args: { _user_id: string }; Returns: string[] }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_script_usage: {
        Args: { script_id: string }
        Returns: undefined
      }
      upvote_script: { Args: { script_id: string }; Returns: undefined }
    }
    Enums: {
      app_role: "teacher" | "crp" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["teacher", "crp", "admin"],
    },
  },
} as const
