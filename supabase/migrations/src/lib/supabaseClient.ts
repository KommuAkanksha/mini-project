import { supabase } from './lib/supabaseClient'

const saveData = async (data: any[]) => {
  const { error } = await supabase.from('datasets').insert(data)

  if (error) {
    console.error(error)
    alert('Error saving dataset')
  } else {
    console.log('Data saved successfully')
  }
}