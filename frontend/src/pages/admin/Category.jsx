import React from 'react'
import FormCategory from '../../components/admin/FormCategory'

const Category = () => {
  return (
    <div>
      {/* Category page delegates create/list logic to FormCategory component. */}
      <FormCategory />
    </div>
  )
}

export default Category