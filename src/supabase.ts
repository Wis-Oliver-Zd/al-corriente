import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  'https://tloactwbrrcwayfyitfs.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRsb2FjdHdicnJjd2F5ZnlpdGZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4ODM0MzQsImV4cCI6MjA5NjQ1OTQzNH0.wW6_0E9-Vnc3IqiMKVTupMWfILJ1VB859QK3gzeAf1U'
)
