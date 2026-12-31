import React from 'react'
 import { IoSearchSharp } from "react-icons/io5";
import { useState } from "react";
const SearchInput = ({ onSearch }) => {
  const [query, setQuery] = useState("");
  const submit = (e) => {
    e.preventDefault();
    onSearch(query);
  };
  return (
    <div>
    <form onSubmit={submit} className='flex items-center gap-2'>
    		<input
          type='text'
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onSearch(e.target.value);
          }}
          placeholder='Search…'
          className='surface-input rounded-xl w-full px-4 py-2.5 text-sm'
        />
    		<button type='submit' className='w-10 h-10 rounded-xl primary-button flex items-center justify-center'>
    			<IoSearchSharp className='w-5 h-5 outline-none' />
    		</button>
    	</form>
    </div>
  )
}

export default SearchInput
