package sr3u.showvisitskeeper.controller.html;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import sr3u.showvisitskeeper.dto.EntityType;
import sr3u.showvisitskeeper.dto.PagedCollection;
import sr3u.showvisitskeeper.dto.PagesInfo;
import sr3u.showvisitskeeper.dto.SearchListEntity;
import sr3u.showvisitskeeper.dto.Query;
import sr3u.showvisitskeeper.service.SearchService;
import sr3u.showvisitskeeper.util.SearchText;

import java.util.List;
import java.util.UUID;

//@CrossOrigin(origins = "${app.cors.origins}", maxAge = 86400, methods = {
//        RequestMethod.GET,
//        RequestMethod.HEAD,
//        RequestMethod.POST,
//        RequestMethod.PUT,
//        RequestMethod.PATCH,
//        RequestMethod.DELETE,
//        RequestMethod.OPTIONS,
//        RequestMethod.TRACE
//})

@RestController
@RequestMapping("/search")
public class SearchController {
    @Autowired
    SearchService searchService;


//    @GetMapping("/pages")
//    public PagesInfo pages(@RequestParam(name = "s") String searchString,
//                           @RequestParam(name = "pageSize") long pageSize) {
//        searchString = Optional.ofNullable(searchString).map(String::toLowerCase).orElse("");
//        return searchService.pages(Query.streamQuery().searchString(searchString.toLowerCase()).build(), pageSize);
//    }

    @GetMapping("/json")
    public PagedCollection<SearchListEntity> search(@RequestParam(name = "s", required = false) String searchString,
                                                    @RequestParam(name = "skip", required = false) Long skip,
                                                    @RequestParam(name = "limit", required = false) Long limit,
                                                    @RequestParam(name = "page", required = false) Long page,
                                                    @RequestParam(name = "pageSize", required = false) Long pageSize,
                                                    @RequestParam(name = "item_types_order", required = false) List<EntityType> itemTypesOrder,
                                                     @RequestParam(name = "excludeId", required = false) UUID excludeId) {
        return map(searchRaw(searchString, skip, limit, page, pageSize, itemTypesOrder, excludeId));
    }

    public SearchService.Result searchRaw(@RequestParam(name = "s", required = false) String searchString,
                                          @RequestParam(name = "skip", required = false) Long skip,
                                          @RequestParam(name = "limit", required = false) Long limit,
                                          @RequestParam(name = "page", required = false) Long page,
                                          @RequestParam(name = "pageSize", required = false) Long pageSize,
                                          @RequestParam(name = "item_types_order", required = false) List<EntityType> itemTypesOrder,
                                           @RequestParam(name = "excludeId", required = false) UUID excludeId) {
        String search = normalize(searchString);
        if (page != null) {
            return searchService.search(Query.pagedQuery().searchString(search).page(page).pageSize(pageSize).itemTypesOrder(itemTypesOrder).excludeId(excludeId).build());
        }
        if (skip != null && limit != null) {
            return searchService.search(Query.streamQuery().searchString(search).skip(skip).limit(limit).itemTypesOrder(itemTypesOrder).excludeId(excludeId).build());
        }
        return searchService.search(Query.streamQuery().searchString(search).itemTypesOrder(itemTypesOrder).excludeId(excludeId).build());
    }

    private static String normalize(String searchString) {
        return SearchText.normalize(searchString);
    }

    private PagedCollection<SearchListEntity> map(SearchService.Result result) {
        return new PagedCollection<>(result.getPagesInfo(), result.getResults());
    }


}
